import { test } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage.js';
import { SnagPage } from '../pages/SnagPage.js';
import ExcelUtils from '../utils/ExcelUtils.js';

const snagData = ExcelUtils.readExcel('./test-data/GMAGTestData.xlsx', 'Snag');
const statusData = ExcelUtils.readExcel('./test-data/GMAGTestData.xlsx', 'SnagStatus');

// Rows with the same TestCaseID are the steps of one test, in sheet order
const testCases = new Map();
for (const row of statusData) {
  const id = String(row.TestCaseID).trim();
  if (!id) throw new Error('TestCaseID is missing in SnagStatus sheet.');
  if (!testCases.has(id)) testCases.set(id, []);
  testCases.get(id).push(row);
}

test.describe('GMAG - Snag status', () => {
  // The dashboard counts must not change while a test is comparing them,
  // so run the tests one at a time.
  test.describe.configure({ mode: 'default' });
  test.setTimeout(900000);

  for (const [testCaseId, steps] of testCases) {
    const snagCaseId = String(steps[0].SnagTestCaseID).trim();
    const row = snagData.find((r) => String(r.TestCaseID).trim() === snagCaseId);
    if (!row) throw new Error(`SnagTestCaseID "${snagCaseId}" is not in the Snag sheet.`);

    test(`${testCaseId} - Changing a snag's status updates the Snag dashboard`, async ({ page }) => {
      const login = new LoginPage(page);
      const snag = new SnagPage(page);

      await login.openLoginPage();
      await login.login(row.Email, row.Password);
      // Sign-in on QA can take longer than the shared 30 second login check
      await page.waitForURL(/\/dashboard\/bs-admin/, { timeout: 90000 });
      await login.verifyLoginSuccessful();

      await snag.openPropertyModule();
      await snag.searchAndOpenProperty(row.PropertyName);
      await snag.openSnagModule();

      // The test changes only the snag it creates here
      let current = 'Open';
      let { created, lastSeen } = await test.step('Add a snag to work on', async () => {
        await snag.openDashboard();
        const before = await snag.readDashboard();
        console.log(`Dashboard before adding: ${JSON.stringify(before)}`);
        await snag.backToList();

        const newSnag = await snag.addSnag(row);
        await snag.verifySnagListed(newSnag, row);
        await snag.openDashboard();
        return { created: newSnag, lastSeen: await snag.verifyDashboardAfterAdd(before, row) };
      });

      for (const step of steps) {
        const next = snag.validateStatus(step.ChangeTo);

        await test.step(`Change ${created.snagId} from ${current} to ${next}`, async () => {
          // Values captured just before the change, including anything other users did
          await snag.refreshDashboard();
          const before = await snag.readDashboard();
          if (JSON.stringify(before.status) !== JSON.stringify(lastSeen.status)) {
            const note = `Counts changed outside this test before "${current} to ${next}": ` +
              `${JSON.stringify(lastSeen.status)} became ${JSON.stringify(before.status)}`;
            console.log(note);
            test.info().annotations.push({ type: 'outside change', description: note });
          }

          await snag.openSnagFromDashboard(created.snagId);
          if (next === 'Reopened') await snag.verifyReopenedNotInEdit();
          await snag.changeStatus(current, step);
          await snag.closeSnag();

          await snag.openDashboard();
          lastSeen = await snag.verifyDashboardAfterStatusChange(before, current, next);
          await snag.verifyListsAfterStatusChange(
            created.snagId, before, current, next, row.Severity
          );
        });

        current = next;
      }
    });
  }
});

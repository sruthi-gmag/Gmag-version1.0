import { test } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage.js';
import { SnagDashboardFilterPage } from '../pages/SnagDashboardFilterPage.js';
import ExcelUtils from '../utils/ExcelUtils.js';

const snagData = ExcelUtils.readExcel('./test-data/GMAGTestData.xlsx', 'Snag');
const filterData = ExcelUtils.readExcel('./test-data/GMAGTestData.xlsx', 'SnagDashboardFilter');

// Rows with the same TestCaseID are the checks of one test, in sheet order
const testCases = new Map();
for (const row of filterData) {
  const id = String(row.TestCaseID).trim();
  if (!id) throw new Error('TestCaseID is missing in SnagDashboardFilter sheet.');
  if (!testCases.has(id)) testCases.set(id, []);
  testCases.get(id).push(row);
}

test.describe('GMAG - Snag dashboard filters', () => {
  // The tests only read snags, but all use the same account, so run them one at a time
  test.describe.configure({ mode: 'default' });
  test.setTimeout(1200000);

  for (const [testCaseId, rows] of testCases) {
    // The account and property come from the Snag sheet
    const snagCaseId = String(rows[0].SnagTestCaseID).trim();
    const account = snagData.find((r) => String(r.TestCaseID).trim() === snagCaseId);
    if (!account) throw new Error(`SnagTestCaseID "${snagCaseId}" is not in the Snag sheet.`);

    const title = String(rows[0].TestCaseName).trim();

    test(`${testCaseId} - ${title}`, async ({ page }) => {
      const login = new LoginPage(page);
      const snag = new SnagDashboardFilterPage(page);
      const scenarios = rows.map((row) => snag.scenario(row));

      await login.openLoginPage();
      await login.login(account.Email, account.Password);
      // Sign-in on QA can take longer than the shared 30 second login check
      await page.waitForURL(/\/dashboard\/bs-admin/, { timeout: 90000 });
      await login.verifyLoginSuccessful();

      await snag.openPropertyModule();
      await snag.searchAndOpenProperty(account.PropertyName);
      await snag.openSnagModule();

      const snags = await test.step('Note the details of every snag', () => snag.readAllSnags());
      await snag.openDashboard();

      const withResults = (s) => snag.expectedDashboard(snags, s.filters).total > 0;

      for (const { name, filters } of scenarios) {
        await test.step(name, async () => {
          await snag.applyDashboardFilters(filters);
          await snag.verifyDashboardLabels(filters, name);
          const expected = await snag.verifyDashboardValues(snags, filters, name);
          if (expected.total > 0) await snag.verifyCardLists(snags, filters, name);
        });
      }

      // Extra checks on the first row with several filters, and the first with no match
      const combined = scenarios.find(
        (s) => Object.keys(s.filters).length > 1 && withResults(s)
      );
      if (combined) {
        await test.step('Remove filters one at a time', () =>
          snag.verifyRemovingEachDashboardFilter(snags, combined.filters, combined.name));
      }

      const empty = scenarios.find((s) => !withResults(s));
      if (empty) {
        await test.step('"Clear filters" on the empty dashboard', () =>
          snag.verifyEmptyClearButton(snags, empty.filters, empty.name));
      }

      await test.step('Clearing every filter shows all snags again', async () => {
        await snag.resetDashboardFilters();
        await snag.verifyDashboardValues(snags, {}, 'No filters');
      });
    });
  }
});

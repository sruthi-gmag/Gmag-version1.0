import { test } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage.js';
import { SnagPage } from '../pages/SnagPage.js';
import ExcelUtils from '../utils/ExcelUtils.js';

const snagData = ExcelUtils.readExcel('./test-data/GMAGTestData.xlsx', 'Snag');

test.describe('GMAG - Snag', () => {
  // The dashboard counts must not change while a test is comparing them,
  // so run the rows one at a time.
  test.describe.configure({ mode: 'default' });
  test.setTimeout(300000);

  // One test per row of the Snag sheet: add a snag and check the dashboard values.
  for (const [index, row] of snagData.entries()) {
    const testCaseId = String(row.TestCaseID || `TC_SNAG_${String(index + 1).padStart(3, '0')}`).trim();

    test(`${testCaseId} - Adding a ${row.Severity} snag "${row.Title}" updates the Snag dashboard`, async ({ page }) => {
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

      const before = await test.step('Read the dashboard before adding the snag', async () => {
        await snag.openDashboard();
        const values = await snag.readDashboard();
        console.log(`Dashboard before: ${JSON.stringify(values)}`);
        await snag.backToList();
        return values;
      });

      const created = await test.step('Add the snag', () => snag.addSnag(row));

      await test.step('Check the new snag in the list and on its detail page', async () => {
        await snag.verifySnagListed(created, row);
        await snag.openSnag(created.snagId);
        await snag.verifySnagDetails(created, row);
        await snag.closeSnag();
      });

      await test.step('Check how the dashboard values changed', async () => {
        await snag.openDashboard();
        await snag.verifyDashboardAfterAdd(before, row);
      });

      await test.step('Check the list behind each dashboard tile', () =>
        snag.verifyAllTileLists(created.snagId, row.Severity));
    });
  }
});

import { test } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage.js';
import { SnagFilterPage } from '../pages/SnagFilterPage.js';
import ExcelUtils from '../utils/ExcelUtils.js';

const snagData = ExcelUtils.readExcel('./test-data/GMAGTestData.xlsx', 'Snag');
const filterData = ExcelUtils.readExcel('./test-data/GMAGTestData.xlsx', 'SnagFilter');

// Rows with the same TestCaseID are the checks of one test, in sheet order
const testCases = new Map();
for (const row of filterData) {
  const id = String(row.TestCaseID).trim();
  if (!id) throw new Error('TestCaseID is missing in SnagFilter sheet.');
  if (!testCases.has(id)) testCases.set(id, []);
  testCases.get(id).push(row);
}

test.describe('GMAG - Snag search and filters', () => {
  // The tests only read snags, but all use the same account, so run them one at a time
  test.describe.configure({ mode: 'default' });
  test.setTimeout(900000);

  for (const [testCaseId, rows] of testCases) {
    // The account and property come from the Snag sheet
    const snagCaseId = String(rows[0].SnagTestCaseID).trim();
    const account = snagData.find((r) => String(r.TestCaseID).trim() === snagCaseId);
    if (!account) throw new Error(`SnagTestCaseID "${snagCaseId}" is not in the Snag sheet.`);

    const title = String(rows[0].TestCaseName).trim();

    test(`${testCaseId} - ${title}`, async ({ page }) => {
      const login = new LoginPage(page);
      const snag = new SnagFilterPage(page);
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

      for (const scenario of scenarios) {
        await test.step(scenario.name, async () => {
          await snag.applyScenario(scenario);
          await snag.verifyChosenFilters(scenario.filters, scenario.name);
          await snag.verifyResults(snag.expectedIds(snags, scenario), scenario.name);
        });
      }

      // Extra checks on the first row that uses several filters and finds something
      const combined = scenarios.find(
        (s) => Object.keys(s.filters).length > 1 && snag.expectedIds(snags, s).length > 0
      );
      if (combined) {
        await test.step('Remove filters one at a time', () =>
          snag.verifyRemovingEachFilter(snags, combined));
        await test.step('Search and filters are kept after opening a snag', () =>
          snag.verifyKeptAfterOpeningSnag(snags, combined));
      }

      await test.step('Clearing everything shows all snags again', async () => {
        await snag.resetSearchAndFilters();
        await snag.verifyResults(snags.map((s) => s.id), 'No search or filters');
      });
    });
  }
});

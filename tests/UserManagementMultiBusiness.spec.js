const { test, expect } = require('@playwright/test');

const ExcelUtils = require('../utils/ExcelUtils.js');
const CreatePasswordPage = require('../pages/CreatePasswordPage.js');
const AddBusinessPage = require('../pages/AddBusinessPage.js');
const {
  getNextEmailId,
  waitForActivationLink,
} = require('../utils/GmailUtils.js');
const { login, loginAsAdmin } = require('../utils/UserManagementUtils.js');

// A created business stays on the site, so every run adds four letters
// (changing every minute) to the sheet's name, email and business name
let tag = '';
for (let n = Math.floor(Date.now() / 60000); tag.length < 4; n = Math.floor(n / 26)) {
  tag = String.fromCharCode(97 + (n % 26)) + tag;
}

const users = ExcelUtils
  .readExcel('./test-data/GMAGTestData.xlsx', 'UMMultiBusiness')
  .map((row) => ({
    ...row,
    Name: `${row.Name} ${tag}`,
    Email: String(row.Email).trim().replace('@', `.${tag}@`),
    BusinessName: `${row.BusinessName} ${tag}`,
  }));

// The dashboard each added role has in the Business Admin's business
const dashboards = {
  'Business Admin': /\/dashboard\/bs-admin/,
  'Project Admin': /\/dashboard\/project-admin/,
  'Professional': /\/dashboard\/project-employee/,
};

test.describe.configure({ mode: 'default' });

test.describe('TC4 - User Management - activated user with two businesses', () => {

  for (const user of users) {

    test(`TC4 ${user.TestCaseID}: ${user.Role} adds another business and switches between both`, async ({ page, browser }) => {

      test.setTimeout(600000);

      const userManagement = await loginAsAdmin(page);

      await userManagement.search(user.Name);
      await expect(
        userManagement.userRow(user.Name),
        'Use a new Name, Email and BusinessName in the UMMultiBusiness sheet'
      ).toHaveCount(0);

      const firstEmailId = await getNextEmailId();

      await test.step('Business Admin adds the user', async () => {
        await userManagement.search('');
        await userManagement.addUser(user);
        await userManagement.expectStatus(user.Name, 'Inactive');
      });

      const userContext = await browser.newContext();
      const userPage = await userContext.newPage();
      const business = new AddBusinessPage(userPage);
      let firstBusiness;

      await test.step('User activates from the email and signs in', async () => {
        await userPage.goto(await waitForActivationLink(firstEmailId));
        const createPassword = new CreatePasswordPage(userPage);
        await createPassword.createPassword(user.Password, user.Password);
        await createPassword.verifyLoginPage();
        await userManagement.expectStatus(user.Name, 'Active');

        await login(userPage, user.Email, user.Password);
        await expect(userPage).toHaveURL(/\/dashboard/, { timeout: 90000 });
        await business.postponeTerms();
        firstBusiness = (await business.currentName.innerText()).trim();
      });

      await test.step('User adds another business', async () => {
        await business.addBusiness(user.BusinessName, user.Address);
      });

      const body = userPage.locator('body');

      // After adding, the app already shows the new business's name but can
      // keep the old dashboard, so always switch from one business to the other
      await test.step('First business: the user keeps the added role', async () => {
        await business.switchTo(firstBusiness);
        await expect(userPage).toHaveURL(dashboards[user.Role]);
        await expect(body).toContainText(user.Designation);
      });

      await test.step('New business: the user is its Admin, with no properties', async () => {
        await business.switchTo(user.BusinessName);
        await expect(userPage).toHaveURL(/\/dashboard\/bs-admin/);
        await expect(body).toContainText('No properties yet', { timeout: 30000 });
      });

      await test.step('User can switch back to the first business', async () => {
        await business.switchTo(firstBusiness);
        await expect(userPage).toHaveURL(dashboards[user.Role]);
      });

      await userContext.close();

      // The business stays on the site, but the test user is removed
      await test.step('Delete the test user', async () => {
        await userManagement.deleteUser(user.Name, user.Email);
      });
    });
  }
});

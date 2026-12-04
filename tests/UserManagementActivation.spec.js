const { test, expect } = require('@playwright/test');

const CreatePasswordPage = require('../pages/CreatePasswordPage.js');
const {
  getNextEmailId,
  waitForActivationLink,
} = require('../utils/GmailUtils.js');
const {
  users,
  login,
  loginAsAdmin,
} = require('../utils/UserManagementUtils.js');

// All rows share one Gmail inbox, so run one test at a time
test.describe.configure({ mode: 'default' });

test.describe('TC2 - User Management - activate inactive user', () => {

  for (const user of users) {

    test(`TC2 ${user.TestCaseID}: inactive ${user.Role} activates by email link and becomes Active`, async ({ page, browser }) => {

      test.setTimeout(300000);

      const userManagement = await loginAsAdmin(page);

      await userManagement.search(user.Name);
      await expect(
        userManagement.userRow(user.Name),
        'Use a new Name and Email in the UserManagement sheet'
      ).toHaveCount(0);

      const firstEmailId = await getNextEmailId();

      await test.step('Add the user', async () => {
        await userManagement.search('');
        await userManagement.addUser(user);
      });

      await test.step('New user is listed with the right role and Inactive', async () => {
        await userManagement.expectStatus(user.Name, 'Inactive');
        await expect(
          userManagement.userRow(user.Name).getByRole('cell', { name: user.Role, exact: true })
        ).toBeVisible();
      });

      // A separate session, so the admin stays signed in
      const userContext = await browser.newContext();
      const userPage = await userContext.newPage();

      const activationUrl = await test.step('Activation email arrives', () =>
        waitForActivationLink(firstEmailId));

      const createPasswordPage = new CreatePasswordPage(userPage);

      await test.step('User creates a password', async () => {
        await userPage.goto(activationUrl);
        await createPasswordPage.createPassword(user.Password, user.Password);
        await createPasswordPage.verifyLoginPage();
      });

      await test.step('Admin sees the user as Active', async () => {
        await userManagement.expectStatus(user.Name, 'Active');
      });

      await test.step('Activated user can sign in', async () => {
        await login(userPage, user.Email, user.Password);
        // The first sign-in after activation can be slow
        await expect(userPage).not.toHaveURL(/\/login/, { timeout: 90000 });
      });

      await userContext.close();
    });
  }
});

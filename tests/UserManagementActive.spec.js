const { test, expect } = require('@playwright/test');

const {
  users,
  roles,
  loginAsAdmin,
  expectLoginAccess,
} = require('../utils/UserManagementUtils.js');

// Run UserManagementActivation.spec.js first: it creates the active users
test.describe.configure({ mode: 'default' });

// Uses the users that TC2 activated, and deletes them at the end
test.describe('TC3 - User Management - active user', () => {

  for (const user of users) {

    test(`TC3 ${user.TestCaseID}: active ${user.Role} - view, edit role, check login, delete`, async ({ page, browser }) => {

      test.setTimeout(600000);

      const userManagement = await loginAsAdmin(page);

      await test.step('User is Active (run TC2 first)', async () => {
        await userManagement.expectStatus(user.Name, 'Active');
      });

      await test.step('View Details shows the user', async () => {
        await userManagement.chooseAction(user.Name, 'View Details');
        for (const value of [user.Name, user.Email, 'Active', user.Role, user.Designation]) {
          await expect(userManagement.dialog).toContainText(value);
        }
        await userManagement.dialog.getByRole('button', { name: 'Close' }).last().click();
        await expect(userManagement.dialog).toBeHidden();
      });

      // Change to the two other roles, then back to the original one
      for (const role of [...roles.filter((r) => r !== user.Role), user.Role]) {
        await test.step(`Edit changes the role to ${role}`, async () => {
          await userManagement.changeRole(user.Name, role, user.PropertyName);
          await userManagement.expectStatus(user.Name, 'Active');
          await expect(
            userManagement.userRow(user.Name).getByRole('cell', { name: role, exact: true })
          ).toBeVisible();
        });

        await test.step(`User's own login reflects the ${role} role`, () =>
          expectLoginAccess(browser, user, role));
      }

      await test.step('Delete removes the user', async () => {
        await userManagement.deleteUser(user.Name, user.Email);
        await userManagement.open();
        await userManagement.search(user.Name);
        await expect(userManagement.userRow(user.Name)).toHaveCount(0);
      });
    });
  }
});

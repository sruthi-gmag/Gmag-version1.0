const { test, expect } = require('@playwright/test');

const {
  getNextEmailId,
  waitForActivationEmails,
} = require('../utils/GmailUtils.js');
const {
  users,
  roles,
  loginAsAdmin,
} = require('../utils/UserManagementUtils.js');

// All rows share one Gmail inbox, so run one test at a time
test.describe.configure({ mode: 'default' });

test.describe('TC1 - User Management - inactive user', () => {

  for (const user of users) {

    test(`TC1 ${user.TestCaseID}: inactive ${user.Role} - email, resend, view, edit role, delete`, async ({ page }) => {

      test.setTimeout(600000);

      const userManagement = await loginAsAdmin(page);

      await userManagement.search(user.Name);
      await expect(
        userManagement.userRow(user.Name),
        'Use a new Name and Email in the UserManagement sheet'
      ).toHaveCount(0);

      // The QA app delivers all activation emails to the test Gmail inbox
      const firstEmailId = await getNextEmailId();

      await test.step('Add the user, who is listed as Inactive', async () => {
        await userManagement.search('');
        await userManagement.addUser(user);
        await userManagement.expectStatus(user.Name, 'Inactive');
      });

      await test.step('Activation email is sent to the user', async () => {
        await waitForActivationEmails(firstEmailId, 1);
      });

      await test.step('Resend Email Invitation sends another email', async () => {
        await userManagement.chooseAction(user.Name, 'Resend Email Invitation');
        await waitForActivationEmails(firstEmailId, 2);
      });

      await test.step('View Details shows the user', async () => {
        await userManagement.chooseAction(user.Name, 'View Details');
        for (const value of [user.Name, user.Email, 'Inactive', user.Role, user.Designation]) {
          await expect(userManagement.dialog).toContainText(value);
        }
        await userManagement.dialog.getByRole('button', { name: 'Close' }).last().click();
        await expect(userManagement.dialog).toBeHidden();
      });

      // Change to the two other roles, then back to the original one
      for (const role of [...roles.filter((r) => r !== user.Role), user.Role]) {
        await test.step(`Edit changes the role to ${role}`, async () => {
          await userManagement.changeRole(user.Name, role, user.PropertyName);
          await userManagement.expectStatus(user.Name, 'Inactive');
          await expect(
            userManagement.userRow(user.Name).getByRole('cell', { name: role, exact: true })
          ).toBeVisible();
        });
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

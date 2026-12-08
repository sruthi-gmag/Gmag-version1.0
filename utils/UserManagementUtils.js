// Shared by the UserManagement spec files
const { expect } = require('@playwright/test');

const ExcelUtils = require('./ExcelUtils.js');
const UserManagementPage = require('../pages/UserManagementPage.js');
const CreatePasswordPage = require('../pages/CreatePasswordPage.js');
const { getNextEmailId, waitForActivationLink } = require('./GmailUtils.js');

// Gmail credentials come from the local .env file (not committed)
if (require('fs').existsSync('.env')) {
  process.loadEnvFile('.env');
}

const users = ExcelUtils.readExcel(
  './test-data/GMAGTestData.xlsx',
  'UserManagement'
);
const admin = users[0];

// LoginPage.js uses ES module syntax, so it is loaded with import()
async function login(page, email, password) {
  const { LoginPage } = await import('../pages/LoginPage.js');
  const loginPage = new LoginPage(page);

  await loginPage.openLoginPage();
  await loginPage.login(email, password);
}

async function loginAsAdmin(page) {
  await login(page, admin.AdminEmail, admin.AdminPassword);
  await expect(page).toHaveURL(/\/dashboard/, { timeout: 30000 });

  const userManagement = new UserManagementPage(page);
  await userManagement.open();

  return userManagement;
}

// The dashboard each role lands on after signing in
const dashboards = {
  'Business Admin': /\/dashboard\/bs-admin/,
  'Project Admin': /\/dashboard\/project-admin/,
  'Professional': /\/dashboard\/project-employee/,
};

// Signs in as the user in a separate session and checks what their role gives them
async function expectLoginAccess(browser, user, role) {
  const context = await browser.newContext();
  const page = await context.newPage();

  await login(page, user.Email, user.Password);
  await expect(page).toHaveURL(dashboards[role], { timeout: 90000 });

  const body = page.locator('body');
  await expect(body).toContainText(user.Name);
  await expect(body).toContainText(user.Designation);

  // A Business Admin has every property; the others only the assigned one
  if (role !== 'Business Admin') {
    await expect(body).toContainText(/Total Projects\s*1(?!\d)/, {
      useInnerText: true,
      timeout: 30000,
    });
    // Not getByRole: the Terms of Service popup hides the page from role locators
    await expect(page.locator('h3', { hasText: user.PropertyName })).toBeVisible();
  }

  await context.close();
}

const roles = ['Business Admin', 'Project Admin', 'Professional'];

// Adds the user and activates it from the email, so a test that needs an
// Active user does not depend on another test having run first
async function createActiveUser(userManagement, browser, user) {
  await userManagement.removeIfExists(user.Name, user.Email);

  const firstEmailId = await getNextEmailId();

  await userManagement.search('');
  await userManagement.addUser(user);
  await userManagement.expectStatus(user.Name, 'Inactive');

  const context = await browser.newContext();
  const page = await context.newPage();

  // The QA mail is sometimes late or lost: ask for the invitation again once
  let link;
  try {
    link = await waitForActivationLink(firstEmailId, 60000);
  } catch {
    await userManagement.chooseAction(user.Name, 'Resend Email Invitation');
    link = await waitForActivationLink(firstEmailId, 120000);
  }

  await page.goto(link);
  const createPassword = new CreatePasswordPage(page);
  await createPassword.createPassword(user.Password, user.Password);
  await createPassword.verifyLoginPage();
  await context.close();

  await userManagement.expectStatus(user.Name, 'Active');
}

module.exports = { users, roles, login, loginAsAdmin, expectLoginAccess, createActiveUser };

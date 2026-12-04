
const { test } = require('@playwright/test');

const ExcelUtils = require('../utils/ExcelUtils.js');
const SignupPage = require('../pages/SignupPage.js');
const CreatePasswordPage = require('../pages/CreatePasswordPage.js');
const { getNextEmailId, waitForActivationLink } = require('../utils/GmailUtils.js');

// Gmail credentials come from the local .env file (not committed)
if (require('fs').existsSync('.env')) {
  process.loadEnvFile('.env');
}

const testData = ExcelUtils.readExcel(
  './test-data/GMAGTestData.xlsx',
  'Signup'
);

test.describe('GMAG Signup and Password Creation', () => {

  // Rows share one Gmail inbox, so run them one at a time
  test.describe.configure({ mode: 'default' });

  for (const [index, data] of testData.entries()) {

    test(`Signup and create password - row ${index + 2}`, async ({ page }) => {

      test.setTimeout(180000);

      // Step 1: Open GMAG login page
      await page.goto('/login');

      const signupPage = new SignupPage(page);

      // Step 2: Open registration page
      await signupPage.openRegistration();

      // Only emails that arrive after this point belong to this signup
      const firstEmailId = await getNextEmailId();

      // Step 3: Register user
      await signupPage.registerUser(
        data.Name,
        data.Email
      );

      // Step 4: Acknowledge confirmation
      await signupPage.acknowledgeMessage();

      // Step 5: Read the activation link from Gmail
      const activationUrl =
        await waitForActivationLink(firstEmailId);

      // Step 6: Create password
      await page.goto(activationUrl);

      const createPasswordPage = new CreatePasswordPage(page);

      await createPasswordPage.createPassword(
        data.Password,
        data.ConfirmPassword
      );

      // Step 7: Verify login page
      await createPasswordPage.verifyLoginPage();

      console.log(
        `Signup completed successfully for ${data.Email}`
      );

    });
  }
});

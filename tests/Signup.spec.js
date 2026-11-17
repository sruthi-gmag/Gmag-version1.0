
const { test, expect } = require('@playwright/test');

const ExcelUtils = require('../utils/ExcelUtils.js');
const SignupPage = require('../pages/SignupPage.js');
const YopmailPage = require('../pages/YopmailPage.js');
const CreatePasswordPage = require('../pages/CreatePasswordPage.js');

const testData = ExcelUtils.readExcel(
  './test-data/GMAGTestData.xlsx',
  'Signup'
);

test.describe('GMAG Signup and Password Creation', () => {

  for (const [index, data] of testData.entries()) {

    test(`Signup and create password - row ${index + 2}`, async ({ page }) => {

      test.setTimeout(180000);

      // Step 1: Open GMAG login page
      await page.goto('/login');

      const signupPage = new SignupPage(page);

      // Step 2: Open registration page
      await signupPage.openRegistration();

      // Step 3: Register user
      await signupPage.registerUser(
        data.Name,
        data.Email
      );

      // Step 4: Acknowledge confirmation
      await signupPage.acknowledgeMessage();

      // Step 5: Open YOPmail inbox
      const yopmailPage = new YopmailPage(page);

      await yopmailPage.openInbox(
        data.YopmailUrl,
        data.YopmailInbox
      );

      // Step 6: Find password creation email
      const passwordPageTab =
        await yopmailPage.openPasswordCreationEmail();

      // Step 7: Create password
      const createPasswordPage =
        new CreatePasswordPage(passwordPageTab);

      await createPasswordPage.createPassword(
        data.Password,
        data.ConfirmPassword
      );

      // Step 8: Verify login page
      await createPasswordPage.verifyLoginPage();

      console.log(
        `Signup completed successfully for ${data.Email}`
      );

    });
  }
});

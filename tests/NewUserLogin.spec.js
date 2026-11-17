
import { test } from '@playwright/test';
import { NewUserLoginPage } from '../pages/NewUserLoginPage.js';
import ExcelUtils from '../utils/ExcelUtils.js';

// Read newly registered user data from Excel
const newUsers = ExcelUtils.readExcel(
  './test-data/GMAGTestData.xlsx',
  'NewUsers'
);

test.describe('GMAG - Newly Registered User Login', () => {

  for (const [index, user] of newUsers.entries()) {

    test(`New User Login - ${user.UserID || user.Email}`, async ({ page }) => {

      test.setTimeout(60000);

      // Validate Excel test data
      if (!user.Email || !user.Password) {
        throw new Error(
          `Email or Password is missing at Excel row ${index + 2}.`
        );
      }

      const newUserLoginPage = new NewUserLoginPage(page);

      // Step 1: Open GMAG login page
      await newUserLoginPage.openLoginPage();

      // Step 2: Login with newly registered user
      await newUserLoginPage.login(
        user.Email,
        user.Password
      );

      // Step 3: Verify redirect and Terms of Service heading
      await newUserLoginPage.verifyNewUserRedirect();

      console.log(
        `New user login test completed successfully: ${user.Email}`
      );

    });
  }
});

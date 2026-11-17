
import { test } from '@playwright/test';

import { NewUserLoginPage } from '../pages/NewUserLoginPage.js';
import { DeclarationPage } from '../pages/DeclarationPage.js';
import ExcelUtils from '../utils/ExcelUtils.js';

const newUserData = ExcelUtils.readExcel(
  './test-data/GMAGTestData.xlsx',
  'NewUsers'
);

test.describe('GMAG - New User Declaration Acceptance', () => {
  for (const user of newUserData) {
    test(
      `Declaration Acceptance - ${user.UserID || user.Email}`,
      async ({ page }) => {
        test.setTimeout(180000);

        if (!user.Email || !user.Password) {
          throw new Error(
            `Email or Password is missing for ${
              user.UserID || 'New User'
            } in the NewUsers sheet.`
          );
        }

        const newUserLoginPage = new NewUserLoginPage(page);
        const declarationPage = new DeclarationPage(page);

        // Step 1: Open the login page
        await newUserLoginPage.openLoginPage();

        // Step 2: Login with the new user credentials
        await newUserLoginPage.login(user.Email, user.Password);

        // Step 3: Verify redirection and Terms of Service popup
        await newUserLoginPage.verifyNewUserRedirect();

        // Step 4: Verify the Terms of Service popup
        await declarationPage.verifyTermsPopup();

        // Step 5: Scroll to the end of the Terms of Service
        await declarationPage.scrollTermsToEnd();

        // Step 6: Accept the Terms of Service
        await declarationPage.acceptTerms();

        // Step 7: Verify only the business registration success heading
        await declarationPage.verifyBusinessRegistrationSuccess();

        console.log(
          `Declaration acceptance verified successfully for ${
            user.UserID || user.Email
          }`
        );
      }
    );
  }
});

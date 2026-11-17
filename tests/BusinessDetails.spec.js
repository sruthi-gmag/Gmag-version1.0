
import { test, expect } from '@playwright/test';

import { NewUserLoginPage } from '../pages/NewUserLoginPage.js';
import { DeclarationPage } from '../pages/DeclarationPage.js';
import { BusinessDetailsPage } from '../pages/BusinessDetailsPage.js';

import ExcelUtils from '../utils/ExcelUtils.js';

// Read New User data from Excel
const newUserData = ExcelUtils.readExcel(
  './test-data/GMAGTestData.xlsx',
  'NewUsers'
);

// Read Business Details data from Excel
const businessData = ExcelUtils.readExcel(
  './test-data/GMAGTestData.xlsx',
  'BusinessDetails'
);

for (const user of newUserData) {
  for (const business of businessData) {

    test(
      `Create Business - ${user.UserID || user.Email} - ${business.TestCaseID}`,
      async ({ page }) => {

        test.setTimeout(180000);

        // Validate New User data
        if (!user.Email || !user.Password) {
          throw new Error(
            `Email or Password is missing for ${
              user.UserID || 'New User'
            } in the NewUsers sheet.`
          );
        }

        // Validate Business Details data
        if (!business.BusinessName || !business.Address) {
          throw new Error(
            `Business Name or Address is missing for ${business.TestCaseID}.`
          );
        }

        // Initialize page objects
        const newUserLoginPage = new NewUserLoginPage(page);
        const declarationPage = new DeclarationPage(page);
        const businessDetailsPage = new BusinessDetailsPage(page);

        // Step 1: Open GMAG Login page
        await newUserLoginPage.openLoginPage();

        // Step 2: Login with new user credentials
        await newUserLoginPage.login(
          user.Email,
          user.Password
        );

        // Step 3: Verify new-user redirection
        await newUserLoginPage.verifyNewUserRedirect();

        // Step 4: Verify Terms of Service popup
        await declarationPage.verifyTermsPopup();

        // Step 5: Scroll Terms and Conditions to the end
        await declarationPage.scrollTermsToEnd();

        // Step 6: Accept Terms and Conditions
        await declarationPage.acceptTerms();

        // Step 7: Verify Business Details page
        // The page is displayed automatically after accepting Terms.
        await businessDetailsPage.verifyBusinessDetailsPage();

        // Step 8: Enter Business Name and Address
        await businessDetailsPage.enterBusinessDetails(
          business.BusinessName,
          business.Address
        );

        // Step 9: Verify entered Business Details
        await businessDetailsPage.verifyEnteredBusinessDetails(
          business.BusinessName,
          business.Address
        );

        // Step 10: Save Business Details
        await businessDetailsPage.saveBusinessDetails();

        // Step 11: Verify redirection to Login page
        await expect(
          businessDetailsPage.signInButton
        ).toBeVisible({
          timeout: 30000,
        });

        console.log(
          `Business submission workflow completed: ${
            user.UserID || user.Email
          } - ${business.TestCaseID}`
        );
      }
    );
  }
}

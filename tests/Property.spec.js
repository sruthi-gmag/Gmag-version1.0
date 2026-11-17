
import { test } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage.js';
import { PropertyPage } from '../pages/PropertyPage.js';
import ExcelUtils from '../utils/ExcelUtils.js';

test.describe('GMAG - Property Creation', () => {

  test('Create property using Excel test data', async ({ page }) => {

    test.setTimeout(300000);

    // Read login data
    const loginData = ExcelUtils.readExcel(
      './test-data/GMAGTestData.xlsx',
      'Login'
    );

    // Read property data
    const propertyData = ExcelUtils.readExcel(
      './test-data/GMAGTestData.xlsx',
      'Property'
    );

    if (!loginData.length) {
      throw new Error('Login worksheet is empty.');
    }

    if (!propertyData.length) {
      throw new Error('Property worksheet is empty.');
    }

    const email = loginData[0].Email;
    const password = loginData[0].Password;

    if (!email || !password) {
      throw new Error(
        'Login email or password is missing in Excel.'
      );
    }

    // Login
    const loginPage = new LoginPage(page);

    await loginPage.openLoginPage();
    await loginPage.login(email, password);
    await loginPage.verifyLoginSuccessful();

    // Initialize Property page
    const propertyPage = new PropertyPage(page);

    await propertyPage.openPropertyModule();

    // Create properties from Excel records
    for (const [index, property] of propertyData.entries()) {

      const propertyName = String(
        property.PropertyName || ''
      ).trim();

      console.log(
        `Creating property ${index + 1}: ${propertyName}`
      );

      // Validate required Excel fields
      const requiredFields = [
        'PropertyName',
        'Country',
        'State',
        'City',
      ];

      for (const field of requiredFields) {
        if (
          !property[field] ||
          !String(property[field]).trim()
        ) {
          throw new Error(
            `${field} is missing in Property worksheet at Excel row ${index + 2}.`
          );
        }
      }

      // Open Add Property
      await propertyPage.openAddProperty();

      // Step 1: Identity
      await propertyPage.enterPropertyName(propertyName);

      // Step 2: Location
      await propertyPage.enterLocationDetails(
        property.Country,
        property.State,
        property.City
      );

      await propertyPage.enterFullAddress(
        property.FullAddress
      );

      // Move to Step 3
      await propertyPage.continueToNextStep();

      // Complete remaining wizard steps
      await propertyPage.completePropertyWizard(
        propertyName
      );

      console.log(
        `Property creation completed: ${propertyName}`
      );

      // Reopen Property module for next record
      if (index < propertyData.length - 1) {
        await propertyPage.openPropertyModule();
      }
    }

    console.log('All property records processed.');

  });

});

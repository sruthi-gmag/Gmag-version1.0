
import { test, expect } from '@playwright/test';

import { LoginPage } from '../pages/LoginPage.js';
import { ScoutPage } from '../pages/ScoutPage.js';
import ExcelUtils from '../utils/ExcelUtils.js';

test.describe('GMAG - Scout Report', () => {
  test('Create Scout reports using Excel test data', async ({ page }) => {
    test.setTimeout(300000);

    // Read login data
    const loginData = ExcelUtils.readExcel(
      './test-data/GMAGTestData.xlsx',
      'Login'
    );

    // Read Scout data
    const scoutData = ExcelUtils.readExcel(
      './test-data/GMAGTestData.xlsx',
      'Scout'
    );

    if (!loginData.length || !scoutData.length) {
      throw new Error('Login or Scout worksheet is empty.');
    }

    // Login credentials
    const email = loginData[0].Email;
    const password = loginData[0].Password;

    if (!email || !password) {
      throw new Error('Login credentials are missing in Excel.');
    }

    // Login using existing LoginPage
    const loginPage = new LoginPage(page);

    await loginPage.openLoginPage();
    await loginPage.login(email, password);
    await loginPage.verifyLoginSuccessful();

    // Open Property
    const propertyMenu = page
      .getByRole('navigation')
      .getByText('Property', { exact: true });

    await propertyMenu.click();

    // Read property name from Excel
    const propertyName = String(
      scoutData[0].PropertyName || ''
    ).trim();

    if (!propertyName) {
      throw new Error(
        'PropertyName is missing in Scout worksheet.'
      );
    }

    // Search property
    const searchBox = page.getByRole('textbox', {
      name: 'Search…',
    });

    await expect(searchBox).toBeVisible();

    await searchBox.fill(propertyName);

    const propertyHeading = page.getByRole('heading', {
      name: propertyName,
      exact: true,
    }).first();

    await expect(propertyHeading).toBeVisible({
      timeout: 15000,
    });

    await propertyHeading.click();

    // Open Scout
    const scoutPage = new ScoutPage(page);

    await scoutPage.openScout();

    // Create reports using Excel rows
    for (const [index, scout] of scoutData.entries()) {
      const requiredFields = [
        'ReportName',
        'PropertyName',
        'ProjectName',
        'TemplateName',
        'UserName',
      ];

      for (const field of requiredFields) {
        if (
          !scout[field] ||
          !String(scout[field]).trim()
        ) {
          throw new Error(
            `${field} is missing in Scout worksheet at Excel row ${index + 2}.`
          );
        }
      }

      const reportName = String(scout.ReportName).trim();
      const rowPropertyName = String(scout.PropertyName).trim();
      const projectName = String(scout.ProjectName).trim();
      const templateName = String(scout.TemplateName).trim();
      const userName = String(scout.UserName).trim();

      // Ensure all rows belong to the currently opened property
      if (rowPropertyName !== propertyName) {
        throw new Error(
          `PropertyName mismatch at Excel row ${index + 2}. ` +
          `Current property: ${propertyName}, Excel property: ${rowPropertyName}.`
        );
      }

      console.log(
        `Creating Scout report: ${reportName} | Template: ${templateName}`
      );

      await scoutPage.addScoutReport(
        reportName,
        projectName,
        templateName,
        userName
      );

      console.log(
        `Scout report processed successfully: ${reportName}`
      );
    }

    console.log('All Scout reports processed.');
  });
});

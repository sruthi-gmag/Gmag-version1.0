
import { test, expect } from '@playwright/test';

import { LoginPage } from '../pages/LoginPage.js';
import { ProjectPage } from '../pages/ProjectPage.js';
import ExcelUtils from '../utils/ExcelUtils.js';

const loginData = ExcelUtils.readExcel(
  './test-data/GMAGTestData.xlsx',
  'Login'
);

const projectData = ExcelUtils.readExcel(
  './test-data/GMAGTestData.xlsx',
  'AddProject'
);

test.describe('GMAG - Add Multiple Projects Sequentially', () => {

  test.setTimeout(600000);

  test('TC_PROJECT_001 - Add all projects one by one', async ({ page }) => {

    const login = new LoginPage(page);
    const project = new ProjectPage(page);

    const user = loginData[0];

    // Step 1: Login
    await login.openLoginPage();
    await login.login(user.Email, user.Password);
    await login.verifyLoginSuccessful();

    console.log('Login successful.');

    // Step 2: Open Property module
    await project.openPropertyModule();

    // Step 3: Open property only once
    const propertyName = String(
      projectData[0].PropertyName
    ).trim();

    await project.searchProperty(propertyName);

    // Step 4: Add all projects sequentially
    for (const [index, projectDetails] of projectData.entries()) {

      const projectName = String(
        projectDetails.ProjectName
      ).trim();

      console.log(
        `Starting project ${index + 1}/${projectData.length}: ${projectName}`
      );

      // Open Add Project dialog
      await project.clickAddProject();

      // Fill and submit project details
      await project.addProject(projectDetails);

      // Verify the project is created
      await expect(
        page.getByText(projectName, { exact: true }).last()
      ).toBeVisible({ timeout: 30000 });

      console.log(
        `Project ${index + 1} completed successfully: ${projectName}`
      );

    }

    console.log('All projects have been processed successfully.');
  });
});

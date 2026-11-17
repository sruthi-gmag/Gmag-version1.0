
import { expect } from '@playwright/test';

export class ScoutPage {
  constructor(page) {
    this.page = page;

    // Scout navigation
    this.scoutLink = page
      .getByRole('navigation')
      .getByText('Scout', { exact: true });

    // Add New Report
    this.addNewReportButton = page.getByRole('button', {
      name: 'Add New Report',
      exact: true,
    });

    // Add Report dialog
    this.dialog = page.getByRole('dialog');

    // Report name
    this.reportNameInput = this.dialog
      .getByRole('textbox')
      .first();

    // Project dropdown
    this.projectDropdown = this.dialog
      .locator('app-subproject-select')
      .getByRole('combobox');

    this.projectOption = (projectName) =>
      page.getByText(projectName, { exact: true });

    // Template dropdown
    // Combobox order in the dialog:
    // 0 - Project
    // 1 - Template
    // 2 - Assigned To
    this.templateDropdown = this.dialog
      .getByRole('combobox')
      .nth(1);

    // Select only the matching option from the dropdown list
    this.templateOption = (templateName) =>
      page
        .getByRole('listbox', { name: 'Options List' })
        .getByRole('option')
        .filter({ hasText: templateName });

    // User assignment dropdown
    this.userDropdown = this.dialog
      .locator('ng-select')
      .filter({
        hasText: 'Select users to assign...',
      })
      .getByRole('combobox');

    this.userOption = (userName) =>
      page
        .getByRole('listbox', { name: 'Options List' })
        .getByText(userName, { exact: true });

    // Submit
    this.submitButton = this.dialog.getByRole('button', {
      name: 'Submit',
      exact: true,
    });
  }

  // Open Scout module
  async openScout() {
    await expect(this.scoutLink).toBeVisible({
      timeout: 15000,
    });

    await this.scoutLink.click();

    await expect(this.addNewReportButton).toBeVisible({
      timeout: 15000,
    });
  }

  // Open Add New Report
  async openAddNewReport() {
    await expect(this.addNewReportButton).toBeVisible();

    await this.addNewReportButton.click();

    await expect(this.dialog).toBeVisible({
      timeout: 15000,
    });
  }

  // Enter report name
  async enterReportName(reportName) {
    await expect(this.reportNameInput).toBeVisible();

    await this.reportNameInput.fill(reportName);
  }

  // Select project
  async selectProject(projectName) {
    await expect(this.projectDropdown).toBeVisible();

    await this.projectDropdown.click();

    const projectOption = this.projectOption(projectName);

    await expect(projectOption).toBeVisible({
      timeout: 15000,
    });

    await projectOption.click();
  }

  // Select template
  async selectTemplate(templateName) {
    await expect(this.templateDropdown).toBeVisible();

    await this.templateDropdown.click();

    const templateOption = this.templateOption(templateName);

    await expect(templateOption).toHaveCount(1, {
      timeout: 15000,
    });

    await expect(templateOption).toBeVisible();

    await templateOption.click();
  }

  // Assign user
  async assignUser(userName) {
    await expect(this.userDropdown).toBeVisible();

    await this.userDropdown.click();

    const userOption = this.userOption(userName);

    await expect(userOption).toBeVisible({
      timeout: 15000,
    });

    await userOption.click();
  }

  // Submit report
  async submitReport() {
    await expect(this.submitButton).toBeVisible();

    await expect(this.submitButton).toBeEnabled();

    await this.submitButton.click();
  }

  // Verify report creation
  async verifyReportCreated(reportName) {
    const reportHeading = this.page.getByRole('heading', {
      name: reportName,
      exact: true,
    });

    await expect(reportHeading).toBeVisible({
      timeout: 30000,
    });

    console.log(`Scout report created: ${reportName}`);
  }

  // Complete Scout report creation
  async addScoutReport(
    reportName,
    projectName,
    templateName,
    userName
  ) {
    await this.openAddNewReport();

    await this.enterReportName(reportName);

    await this.selectProject(projectName);

    await this.selectTemplate(templateName);

    await this.assignUser(userName);

    await this.submitReport();

    await this.verifyReportCreated(reportName);
  }
}


import { expect } from '@playwright/test';

export class ProjectPage {
  constructor(page) {
    this.page = page;

    // Property navigation
    this.propertyMenu = page.getByText('Property', {
      exact: true,
    });

    // Property search
    this.searchBox = page.getByRole('textbox', {
      name: 'Search…',
      exact: true,
    });

    // Property heading
    this.propertyHeading = (propertyName) =>
      page.getByRole('heading', {
        name: propertyName,
        exact: true,
      });

    // Projects section
    this.projectsHeading = page.getByRole('heading', {
      name: /^Projects\s*\(\d+\)$/,
    });

    this.projectsSection = this.projectsHeading.locator('..');

    // Opens the collapsed panel that holds the Projects section
    this.propertyDetailsToggle = page.getByTestId('toggle-details-btn');

    // Add Project button
    this.addProjectButton = this.projectsSection.getByRole('button', {
      name: 'Add Project',
      exact: true,
    });

    // Add Project form dialog
    this.addProjectDialog = page.getByRole('dialog').first();

    // Separate calendar dialog
    this.calendarDialog = page.getByRole('dialog').nth(1);

    // Project name
    this.projectNameInput = this.addProjectDialog.getByRole('textbox', {
      name: 'e.g. Tower A, Phase 1, Palm Villa Wing',
      exact: true,
    });

    // Dropdowns: Status, Type / Category, Team lead
    this.dropdowns = this.addProjectDialog.locator('ng-select');

    this.statusDropdown = this.dropdowns.nth(0);
    this.phaseDropdown = this.dropdowns.nth(1);
    this.ownerDropdown = this.dropdowns.nth(2);

    // Date picker buttons
    this.calendarButtons = this.addProjectDialog.getByRole('button', {
      name: 'Open calendar',
      exact: true,
    });

    // Description
    this.descriptionInput = this.addProjectDialog.getByPlaceholder(
      'Optional notes or details about this project...',
      { exact: true }
    );

    // Create Project button
    this.createProjectButton = this.addProjectDialog.getByRole('button', {
      name: 'Create Project',
      exact: true,
    });
  }

  // Open Property module
  async openPropertyModule() {
    await expect(this.propertyMenu).toBeVisible({
      timeout: 15000,
    });

    await this.propertyMenu.click();

    await expect(this.searchBox).toBeVisible({
      timeout: 15000,
    });

    console.log('Property module opened.');
  }

  // Search and open property
  async searchProperty(propertyName) {
    const name = String(propertyName ?? '').trim();

    if (!name) {
      throw new Error('Property name is missing in Excel data.');
    }

    await this.searchBox.fill(name);

    const propertyResult = this.propertyHeading(name);

    await expect(propertyResult).toBeVisible({
      timeout: 15000,
    });

    await propertyResult.click();

    console.log(`Property opened: ${name}`);
  }

  // Open the panel only if it is closed, so a second call does not close it
  async openPropertyDetails() {
    await expect(this.propertyDetailsToggle).toBeVisible({
      timeout: 15000,
    });

    const isExpanded = await this.propertyDetailsToggle.getAttribute(
      'aria-expanded'
    );

    if (isExpanded !== 'true') {
      await this.propertyDetailsToggle.click();
    }

    await expect(this.propertyDetailsToggle).toHaveAttribute(
      'aria-expanded',
      'true'
    );
  }

  // Open Add Project dialog
  async clickAddProject() {
    await this.openPropertyDetails();

    await expect(this.projectsHeading).toBeVisible({
      timeout: 15000,
    });

    await expect(this.addProjectButton).toBeVisible({
      timeout: 15000,
    });

    await this.addProjectButton.click();

    await expect(this.addProjectDialog).toBeVisible({
      timeout: 15000,
    });

    await expect(this.projectNameInput).toBeVisible();

    console.log('Add Project dialog opened.');
  }

  // Select dropdown option
  async selectDropdownOption(dropdown, optionName) {
    const value = String(optionName ?? '').trim();

    if (!value) {
      throw new Error('Dropdown option is missing in Excel data.');
    }

    await expect(dropdown).toBeVisible({
      timeout: 10000,
    });

    await dropdown.click();

    const option = this.page.getByRole('option', {
      name: value,
      exact: true,
    });

    await expect(option).toBeVisible({
      timeout: 10000,
    });

    await option.click();

    console.log(`Selected option: ${value}`);
  }

  // Convert Excel date DD/MM/YYYY to calendar accessible name
  getCalendarDateLabel(dateValue) {
    const value = String(dateValue ?? '').trim();

    const match = value.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);

    if (!match) {
      throw new Error(
        `Invalid date: "${value}". Expected DD/MM/YYYY.`
      );
    }

    const day = Number(match[1]);
    const month = Number(match[2]);
    const year = Number(match[3]);

    const date = new Date(year, month - 1, day);

    // Validate date
    if (
      date.getFullYear() !== year ||
      date.getMonth() !== month - 1 ||
      date.getDate() !== day
    ) {
      throw new Error(`Invalid calendar date: "${value}"`);
    }

    const monthName = date.toLocaleString('en-GB', {
      month: 'long',
    });

    return `${day} ${monthName} ${year}`;
  }

  // Select date from calendar
  async selectDate(calendarIndex, dateValue) {
    const dateLabel = this.getCalendarDateLabel(dateValue);

    const calendarButton = this.calendarButtons.nth(calendarIndex);

    await expect(calendarButton).toBeVisible({
      timeout: 10000,
    });

    const isExpanded = await calendarButton.getAttribute(
      'aria-expanded'
    );

    if (isExpanded !== 'true') {
      await calendarButton.click();
    }

    // Wait for the separate calendar dialog
    await expect(this.calendarDialog).toBeVisible({
      timeout: 10000,
    });

    // Find date button inside the calendar dialog
    const dateButton = this.calendarDialog.getByRole('button', {
      name: dateLabel,
      exact: true,
    });

    await expect(dateButton).toBeVisible({
      timeout: 10000,
    });

    await dateButton.click();

    console.log(`Selected date: ${dateLabel}`);
  }

  // Add Project
  async addProject(projectDetails) {
    const projectName = String(
      projectDetails.ProjectName ?? ''
    ).trim();

    if (!projectName) {
      throw new Error('Project name is missing in Excel data.');
    }

    // Enter project name
    await this.projectNameInput.fill(projectName);

    // Select status
    await this.selectDropdownOption(
      this.statusDropdown,
      projectDetails.Status
    );

    // Select phase / category
    await this.selectDropdownOption(
      this.phaseDropdown,
      projectDetails.Phase
    );

    // Select start date
    await this.selectDate(
      0,
      projectDetails.StartDate
    );

    // Select end date
    await this.selectDate(
      1,
      projectDetails.EndDate
    );

    // Select team lead
    await this.selectDropdownOption(
      this.ownerDropdown,
      projectDetails.Owner
    );

    // Fill optional description if provided in Excel
    if (
      projectDetails.Description &&
      String(projectDetails.Description).trim()
    ) {
      await this.descriptionInput.fill(
        String(projectDetails.Description).trim()
      );
    }

    // Create project
    await expect(this.createProjectButton).toBeEnabled({
      timeout: 10000,
    });

    await this.createProjectButton.click();

    // Wait for form dialog to close
    await expect(this.addProjectDialog).toBeHidden({
      timeout: 30000,
    });

    console.log(`Project created: ${projectName}`);
  }
}

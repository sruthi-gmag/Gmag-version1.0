import { expect } from '@playwright/test';
import path from 'path';

export class HubPage {
  constructor(page) {
    this.page = page;

    // Navigation
    this.propertyMenu = page.getByRole('navigation').getByText('Property', { exact: true });
    this.searchBox = page.getByRole('textbox', { name: 'Search…', exact: true });
    this.hubTab = page.getByRole('navigation').getByText('Hub', { exact: true });
    this.addButton = page.getByRole('button', { name: 'Add', exact: true });

    // Drawing form
    this.subprojectDropdown = page
      .locator('#drawingSubprojectSelect')
      .getByRole('combobox');
    this.categoryDropdown = page
      .locator('#drawingCategorySelect')
      .getByRole('combobox');
    this.subcategoryDropdown = page
      .locator('#drawingSubcategorySelect')
      .getByRole('combobox');
    this.titleInput = page.getByRole('textbox', { name: 'Title *' });

    // File upload
    this.browseFilesButton = page
      .locator('#drawingFileUpload')
      .getByRole('button', { name: 'Browse Files' });
    this.fileInput = page.locator('#drawingFileUpload input[type="file"]');

    // Viewers
    this.viewersDropdown = page
      .locator('#drawingViewersSection')
      .getByRole('combobox');
    this.optionsList = page.getByRole('listbox', { name: 'Options List' });

    this.submitButton = page.locator('#drawingSubmitBtn');
  }

  propertyHeading(name) {
    return this.page.getByRole('heading', { name, exact: true });
  }

  async openPropertyModule() {
    await expect(this.propertyMenu).toBeVisible({ timeout: 30000 });
    await this.propertyMenu.click();
    await expect(this.searchBox).toBeVisible({ timeout: 15000 });
  }

  async searchAndOpenProperty(propertyName) {
    const name = String(propertyName ?? '').trim();
    if (!name) throw new Error('PropertyName is missing in Hub sheet.');

    await this.searchBox.fill(name);
    const heading = this.propertyHeading(name);
    await expect(heading).toBeVisible({ timeout: 15000 });
    await heading.click();
    console.log(`Property opened: ${name}`);
  }

  async openHub() {
    await expect(this.hubTab).toBeVisible({ timeout: 15000 });
    await this.hubTab.click();
    await expect(this.addButton).toBeVisible({ timeout: 15000 });
  }

  async clickAdd() {
    await this.addButton.click();
    await expect(this.titleInput).toBeVisible({ timeout: 15000 });
  }

  async selectOption(dropdown, value) {
    const text = String(value ?? '').trim();
    if (!text) throw new Error('Dropdown value is missing in Hub sheet.');

    await dropdown.click();
    // Option names can carry extra text (e.g. "Taj project Phase"), so match on the leading text.
    const escaped = text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const option = this.page
      .getByRole('option', { name: new RegExp('^' + escaped + '(\\s|$)', 'i') })
      .first();
    await expect(option).toBeVisible({ timeout: 15000 });
    await option.click();
  }

  async selectProject(projectName) {
    await this.selectOption(this.subprojectDropdown, projectName);
  }

  async selectCategory(category) {
    await this.selectOption(this.categoryDropdown, category);
  }

  async selectSubcategory(subcategory) {
    await this.selectOption(this.subcategoryDropdown, subcategory);
  }

  async enterTitle(title) {
    const value = String(title ?? '').trim();
    if (!value) throw new Error('Title is missing in Hub sheet.');
    await this.titleInput.fill(value);
    await expect(this.titleInput).toHaveValue(value);
  }

  async uploadFile(filePath) {
    const value = String(filePath ?? '').trim();
    if (!value) throw new Error('FilePath is missing in Hub sheet.');
    await this.fileInput.setInputFiles(path.resolve(value));

    // Submit is rejected ("File is still uploading") until the upload finishes
    await expect(
      this.page.locator('#drawingFileUpload .upload-complete').first()
    ).toBeVisible({ timeout: 60000 });
  }

  // viewers: comma separated names, e.g. "aswathy,Anuradha"
  async selectViewers(viewers) {
    const names = String(viewers ?? '')
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean);

    if (!names.length) return;

    await this.viewersDropdown.click();

    for (const name of names) {
      const option = this.optionsList.getByText(name).first();
      await expect(option).toBeVisible({ timeout: 15000 });
      await option.click();
    }

    // Close the multi-select panel
    await this.page.keyboard.press('Escape');
  }

  async submit() {
    await expect(this.submitButton).toBeEnabled({ timeout: 15000 });

    // Completion alert (snackbar). The UI shows "Upload complete" slightly before the
    // app accepts a submit, so retry while the app answers "File is still uploading".
    const alert = this.page.locator('mat-snack-bar-container').first();
    let alertText = '';

    for (let attempt = 1; attempt <= 5; attempt++) {
      await this.submitButton.click();

      await expect(alert).toBeVisible({ timeout: 30000 });
      alertText = (await alert.innerText()).replace(/\s+/g, ' ').trim();
      console.log(`Submit attempt ${attempt} alert: ${alertText}`);

      if (!/still uploading/i.test(alertText)) break;

      await expect(alert).toBeHidden({ timeout: 15000 });
      await this.page.waitForTimeout(1000);
    }

    expect(alertText, 'Submit should not end on an upload-in-progress alert').not.toMatch(
      /still uploading/i
    );
    await expect(alert).not.toHaveClass(/toast-error/);
    expect(alertText).toMatch(/drawing added successfully/i);

    await expect(this.titleInput).toBeHidden({ timeout: 30000 });
    console.log('Hub drawing submitted.');
  }

  async addHub(data) {
    await this.clickAdd();
    await this.selectProject(data.ProjectName);
    await this.selectCategory(data.Category);
    await this.selectSubcategory(data.Subcategory);
    await this.enterTitle(data.Title);
    await this.uploadFile(data.FilePath);
    await this.selectViewers(data.Viewers);
    await this.submit();
  }
}

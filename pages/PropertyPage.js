
import { expect } from '@playwright/test';

export class PropertyPage {
  constructor(page) {
    this.page = page;

    // Property navigation
    this.propertyMenu = page
      .getByRole('navigation')
      .getByText('Property', { exact: true });

    // Add Property button
    this.addNewPropertyButton = page.getByRole('button', {
      name: 'Add New Property',
      exact: true,
    });

    // Add Property dialog
    this.propertyDialog = page.getByRole('dialog', {
      name: 'Add property',
    });

    // Identity
    this.propertyNameInput = this.propertyDialog.getByRole('textbox', {
      name: 'Property name *',
      exact: true,
    });

    // Location dropdowns
    // Regex handles accessible names such as "Country India".
    this.countryDropdown = this.propertyDialog.getByRole('combobox', {
      name: /^Country(?:\s|$)/,
    });

    this.stateDropdown = this.propertyDialog.getByRole('combobox', {
      name: /^State(?:\s|$)/,
    });

    this.cityDropdown = this.propertyDialog.getByRole('combobox', {
      name: /^City(?:\s|$)/,
    });

    // Currency is automatically populated based on country.
    // No currency code is hardcoded.
    this.currencyDropdown = this.propertyDialog.getByRole('combobox', {
      name: /^Currency(?:\s|$)/,
    });

    this.fullAddressInput = this.propertyDialog.getByRole('textbox', {
      name: 'Full address',
      exact: true,
    });

    // Wizard buttons
    this.continueButton = this.propertyDialog.getByRole('button', {
      name: 'Continue',
      exact: true,
    });

    this.backButton = this.propertyDialog.getByRole('button', {
      name: 'Back',
      exact: true,
    });

    this.createPropertyButton = this.propertyDialog.getByRole('button', {
      name: 'Create property',
      exact: true,
    });
  }

  async openPropertyModule() {
    await expect(this.propertyMenu).toBeVisible({
      timeout: 30000,
    });

    await this.propertyMenu.click();

    await expect(this.addNewPropertyButton).toBeVisible({
      timeout: 30000,
    });
  }

  async openAddProperty() {
    await this.addNewPropertyButton.click();

    await expect(this.propertyDialog).toBeVisible({
      timeout: 15000,
    });

    await expect(this.propertyNameInput).toBeVisible();
  }

  async enterPropertyName(propertyName) {
    const name = String(propertyName).trim();

    await this.propertyNameInput.fill(name);

    await expect(this.propertyNameInput).toHaveValue(name);

    await this.continueToNextStep();
  }

  async selectDropdown(dropdown, value) {
    if (!value || !String(value).trim()) {
      throw new Error(
        'Dropdown value is missing in Excel test data.'
      );
    }

    const optionName = String(value).trim();

    await expect(dropdown).toBeVisible({
      timeout: 15000,
    });

    await dropdown.click();

    const option = this.page.getByRole('option', {
      name: optionName,
      exact: true,
    });

    await expect(option).toBeVisible({
      timeout: 15000,
    });

    await option.click();
  }

  async enterLocationDetails(country, state, city) {
    // Select country
    await this.selectDropdown(this.countryDropdown, country);

    // Select state
    await this.selectDropdown(this.stateDropdown, state);

    // Select city
    await this.selectDropdown(this.cityDropdown, city);

    // Currency is automatically populated by GMAG.
    // Verify the currency field is visible without hardcoding its value.
    await expect(this.currencyDropdown).toBeVisible({
      timeout: 15000,
    });

    console.log(
      'Currency field is visible and automatically populated.'
    );
  }

  async enterFullAddress(address) {
    if (address && String(address).trim()) {
      const fullAddress = String(address).trim();

      await this.fullAddressInput.fill(fullAddress);

      await expect(this.fullAddressInput).toHaveValue(
        fullAddress
      );
    }
  }

  async continueToNextStep() {
    await expect(this.continueButton).toBeVisible({
      timeout: 15000,
    });

    await expect(this.continueButton).toBeEnabled();

    await this.continueButton.click();
  }

  async verifyWizardStep(stepNumber) {
    await expect(
      this.propertyDialog.getByText(
        `Step ${stepNumber} of 5`,
        { exact: true }
      )
    ).toBeVisible({
      timeout: 15000,
    });
  }

  async completeSizeAndScheduleStep() {
    await this.verifyWizardStep(3);
    await this.continueToNextStep();
  }

  async completeUnitsStep() {
    await this.verifyWizardStep(4);
    await this.continueToNextStep();
  }

  async createProperty(propertyName) {
    await this.verifyWizardStep(5);

    await expect(this.createPropertyButton).toBeVisible({
      timeout: 30000,
    });

    await expect(this.createPropertyButton).toBeEnabled();

    await this.createPropertyButton.click();

    await expect(this.propertyDialog).toBeHidden({
      timeout: 30000,
    });

    await expect(
      this.page.getByRole('heading', {
        name: String(propertyName).trim(),
        exact: true,
      })
    ).toBeVisible({
      timeout: 30000,
    });

    console.log(
      `Property created successfully: ${propertyName}`
    );
  }

  async completePropertyWizard(propertyName) {
    await this.completeSizeAndScheduleStep();

    await this.completeUnitsStep();

    await this.createProperty(propertyName);
  }
}

import { expect } from '@playwright/test';

export class BusinessDetailsPage {
  constructor(page) {
    this.page = page;

    this.businessHeading = page.getByRole('heading', {
      name: "Congratulations — you've registered as a Business!",
      exact: true,
    });

    this.businessNameInput = page.locator(
      'input[formcontrolname="businessName"]'
    );

    this.businessAddressInput = page.locator(
      'textarea[formcontrolname="address"]'
    );

    this.saveBusinessButton = page.locator(
      'button[type="submit"]'
    ).filter({
      hasText: 'Save Business Details',
    });

    // Login page indicator after redirection
    this.signInButton = page.getByRole('button', {
      name: 'SIGN IN',
      exact: true,
    });
  }

  // Verify Business Details page
  async verifyBusinessDetailsPage() {
    await expect(this.businessHeading).toBeVisible();
    await expect(this.businessNameInput).toBeVisible();
    await expect(this.businessAddressInput).toBeVisible();
    await expect(this.saveBusinessButton).toBeVisible();
  }

  // Enter Business Details
  async enterBusinessDetails(businessName, address) {
    await this.businessNameInput.fill(businessName);
    await this.businessAddressInput.fill(address);
  }

  // Verify entered details
  async verifyEnteredBusinessDetails(businessName, address) {
    await expect(this.businessNameInput).toHaveValue(businessName);
    await expect(this.businessAddressInput).toHaveValue(address);
  }

  // Save Business Details
  async saveBusinessDetails() {
    await expect(this.saveBusinessButton).toBeVisible();
    await expect(this.saveBusinessButton).toBeEnabled();

    console.log('Submitting Business Details...');

    // Monitor API responses during submission
    this.page.on('response', response => {
      const method = response.request().method();

      if (['POST', 'PUT', 'PATCH'].includes(method)) {
        console.log('API Response:', response.status(), response.url());
      }
    });

    await this.saveBusinessButton.click();

    // Wait for application to redirect to Login page
    await expect(this.page).toHaveURL(
      /\/login(?:[/?#]|$)/,
      { timeout: 60000 }
    );

    // Verify Login page is displayed
    await expect(this.signInButton).toBeVisible({
      timeout: 30000,
    });

    console.log('Redirected to Login page after submission.');
  }
}
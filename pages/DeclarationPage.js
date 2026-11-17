
import { expect } from '@playwright/test';

export class DeclarationPage {
  constructor(page) {
    this.page = page;

    // Terms and Conditions popup
    this.termsDialog = page.getByRole('dialog').filter({
      has: page.getByRole('heading', {
        name: 'GMag Terms of Service',
        exact: true,
      }),
    });

    this.termsArticle = this.termsDialog.locator('article');

    this.termsCheckbox = this.termsDialog.getByRole('checkbox', {
      name: /I have read and agree to the GMag Terms of Service/,
    });

    this.acceptContinueButton = this.termsDialog.getByRole('button', {
      name: 'Accept & continue',
      exact: true,
    });

    // Loading spinner
    this.spinnerOverlay = page.locator(
      'ngx-spinner .ngx-spinner-overlay'
    );

    // Business Registration Success heading
    this.businessSuccessHeading = page.getByRole('heading', {
      name: "Congratulations — you've registered as a Business!",
      exact: true,
    });
  }

  // Verify Terms popup
  async verifyTermsPopup() {
    await expect(this.termsDialog).toBeVisible({
      timeout: 30000,
    });

    await expect(
      this.termsDialog.getByRole('heading', {
        name: 'GMag Terms of Service',
        exact: true,
      })
    ).toBeVisible();
  }

  // Scroll Terms and Conditions to the end
  async scrollTermsToEnd() {
    await expect(this.termsArticle).toBeVisible();

    await this.termsArticle.hover();

    await this.page.mouse.wheel(0, 10000);

    await expect(
      this.termsDialog.getByText("You've reached the end")
    ).toBeVisible({
      timeout: 15000,
    });

    await expect(this.termsCheckbox).toBeEnabled();
  }

  // Accept Terms and Conditions
  async acceptTerms() {
    await this.termsCheckbox.check();

    await expect(this.termsCheckbox).toBeChecked();

    await expect(this.acceptContinueButton).toBeEnabled();

    await this.acceptContinueButton.click();

    await expect(this.termsDialog).toBeHidden({
      timeout: 15000,
    });

    console.log('Terms and Conditions accepted successfully.');
  }

  // Verify Business Registration Success heading
  async verifyBusinessRegistrationSuccess() {

    await expect(this.spinnerOverlay).toBeHidden({
      timeout: 60000,
    });

    await expect(this.businessSuccessHeading).toBeVisible({
      timeout: 30000,
    });

    console.log(
      'Business Registration Success heading displayed successfully.'
    );
  }
}

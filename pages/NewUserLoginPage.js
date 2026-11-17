
import { expect } from '@playwright/test';

export class NewUserLoginPage {
  constructor(page) {
    this.page = page;

    // Identify login form using the SIGN IN button
    this.loginForm = page.locator('form').filter({
      has: page.getByRole('button', {
        name: 'SIGN IN',
        exact: true,
      }),
    });

    // Login locators without placeholders
    this.emailInput = this.loginForm.locator(
      'input[formcontrolname="email"]'
    );

    this.passwordInput = this.loginForm.locator(
      'input[formcontrolname="password"]'
    );

    this.signInButton = this.loginForm.getByRole('button', {
      name: 'SIGN IN',
      exact: true,
    });

    // Terms of Service dialog
    this.termsDialog = page.getByRole('dialog').filter({
      has: page.getByRole('heading', {
        name: 'GMag Terms of Service',
        exact: true,
      }),
    });

    this.termsHeading = this.termsDialog.getByRole('heading', {
      name: 'GMag Terms of Service',
      exact: true,
    });
  }

  // Open login page
  async openLoginPage() {
    await this.page.goto('/login');

    await expect(this.emailInput).toBeVisible({
      timeout: 15000,
    });

    await expect(this.passwordInput).toBeVisible();
  }

  // Login using new-user credentials
  async login(email, password) {
    await this.emailInput.fill(String(email).trim());

    await this.passwordInput.fill(String(password));

    await expect(this.signInButton).toBeEnabled();

    await this.signInButton.click();
  }

  // Verify new-user redirection and Terms popup
  async verifyNewUserRedirect() {
    await expect(this.page).toHaveURL(
      /\/select-user-type/,
      {
        timeout: 30000,
      }
    );

    await expect(this.termsDialog).toBeVisible({
      timeout: 30000,
    });

    await expect(this.termsHeading).toBeVisible();

    console.log(
      'New user redirected successfully. Terms of Service popup displayed.'
    );
  }
}

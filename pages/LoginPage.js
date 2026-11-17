
import { expect } from '@playwright/test';

export class LoginPage {
  constructor(page) {
    this.page = page;

    this.loginForm = page.locator('form').filter({
      has: page.getByRole('button', {
        name: 'SIGN IN',
        exact: true,
      }),
    });

    // Updated email locator
    this.emailInput = this.loginForm.getByRole('textbox', {
      name: 'Enter your email',
      exact: true,
    });

    // Updated password locator
    this.passwordInput = this.loginForm.getByPlaceholder(
      'Enter your password',
      { exact: true }
    );

    this.signInButton = this.loginForm.getByRole('button', {
      name: 'SIGN IN',
      exact: true,
    });

    this.propertyMenu = page
      .getByRole('navigation')
      .getByText('Property', { exact: true });
  }

  async openLoginPage() {
    await this.page.goto('/login');

    await expect(this.emailInput).toBeVisible({
      timeout: 15000,
    });
  }

  async login(email, password) {
    await this.emailInput.fill(String(email).trim());
    await this.passwordInput.fill(String(password));

    await expect(this.signInButton).toBeEnabled();

    await this.signInButton.click();
  }

  async verifyLoginSuccessful() {
    await expect(this.page).toHaveURL(
      /\/dashboard\/bs-admin/,
      { timeout: 30000 }
    );

    await expect(this.propertyMenu).toBeVisible({
      timeout: 30000,
    });

    console.log('Login successful.');
  }
}

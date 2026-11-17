
const { expect } = require('@playwright/test');

class CreatePasswordPage {
  constructor(page) {
    this.page = page;

    this.passwordInput = page.getByRole('textbox', {
      name: 'Enter password',
    });

    this.confirmPasswordInput = page.getByRole('textbox', {
      name: 'Confirm password',
    });

    this.continueButton = page.getByRole('button', {
      name: 'Continue',
      exact: true,
    });

    this.loginForm = page.locator('form').filter({
      has: page.getByRole('button', {
        name: 'SIGN IN',
        exact: true,
      }),
    });

    this.loginEmailInput = this.loginForm.getByPlaceholder(
      'Enter your email'
    );
  }

  async createPassword(password, confirmPassword) {

    await expect(this.passwordInput).toBeVisible();

    await this.passwordInput.fill(String(password));

    await expect(this.confirmPasswordInput).toBeVisible();

    await this.confirmPasswordInput.fill(
      String(confirmPassword)
    );

    await expect(this.continueButton).toBeEnabled();

    await this.continueButton.click();

    console.log('Password creation form submitted.');
  }

  async verifyLoginPage() {

    await expect(this.loginForm).toBeVisible({
      timeout: 30000,
    });

    await expect(this.loginEmailInput).toBeVisible();

    console.log('GMAG login page displayed successfully.');
  }
}

module.exports = CreatePasswordPage;


const { expect } = require('@playwright/test');

class SignupPage {
  constructor(page) {
    this.page = page;

    // Register link on the login page
    this.registerNowLink = page.getByText('Register now', {
      exact: true,
    });

    // Signup section
    this.signupHeading = page.getByText('CREATE AN ACCOUNT', {
      exact: true,
    });

    // Name textbox
    this.nameInput = page.getByRole('textbox', {
      name: 'Enter your name',
    });

    // Email textbox scoped to the signup section
    this.signupSection = page.locator('div').filter({
      has: this.signupHeading,
    }).filter({
      has: page.getByRole('button', {
        name: 'SIGN UP',
        exact: true,
      }),
    }).last();

    this.emailInput = this.signupSection.getByRole('textbox', {
      name: 'Enter your email',
    });

    // Signup button
    this.signUpButton = this.signupSection.getByRole('button', {
      name: 'SIGN UP',
      exact: true,
    });

    // Confirmation message button
    this.gotItButton = page.getByRole('button', {
      name: 'Got it',
      exact: true,
    });
  }

  async openRegistration() {
    await expect(this.registerNowLink).toBeVisible({
      timeout: 15000,
    });

    await this.registerNowLink.click();

    await expect(this.signupHeading).toBeVisible({
      timeout: 15000,
    });
  }

  async registerUser(name, email) {
    await expect(this.nameInput).toBeVisible({
      timeout: 15000,
    });

    await this.nameInput.fill(String(name).trim());

    await expect(this.emailInput).toBeVisible({
      timeout: 15000,
    });

    await this.emailInput.fill(String(email).trim());

    await expect(this.signUpButton).toBeEnabled();

    await this.signUpButton.click();
  }

  async acknowledgeMessage() {
    // Waiting for the confirmation proves the signup was accepted
    await expect(this.gotItButton).toBeVisible({
      timeout: 15000,
    });

    await this.gotItButton.click();
  }
}

module.exports = SignupPage;

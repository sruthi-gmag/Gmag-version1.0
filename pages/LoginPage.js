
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
    // The QA site can take 30+ seconds to fire its "load" event (maps, fonts),
    // so wait only for the page and then for the form, and retry once if needed
    await expect(async () => {
      await this.page.goto('/login', { waitUntil: 'domcontentloaded' });
      await expect(this.emailInput).toBeVisible({ timeout: 30000 });
    }).toPass({ intervals: [1000], timeout: 150000 });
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

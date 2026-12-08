const { expect } = require('@playwright/test');

class AddBusinessPage {
  constructor(page) {
    this.page = page;

    // CSS locators: the Terms popup hides the page from role locators
    this.summary = page.locator('[aria-label="Business summary"]');
    this.currentName = this.summary.locator('h6');
    this.addNewBusiness = page.getByText('Add New Business', { exact: true });
    this.switchButton = page.getByRole('button', { name: 'Switch business' });

    this.nameInput = page.locator('input[formcontrolname="businessName"]');
    this.addressInput = page.locator('textarea[formcontrolname="address"]');
    this.readTermsButton = page.getByRole('button', { name: 'Read & accept' });
    this.addButton = page.getByRole('button', { name: 'Add Business' });
  }

  // The Terms popup opens a few seconds after a new user's first sign-in
  async postponeTerms() {
    const later = this.page.getByRole('button', { name: 'Accept later' });
    const shown = await later.waitFor({ timeout: 30000 }).then(() => true, () => false);

    if (shown) {
      await later.click();
      await expect(later).toBeHidden();
    }
  }

  // Registering a business requires the Terms of Service to be accepted
  async acceptTerms() {
    await this.readTermsButton.click();

    const dialog = this.page.getByRole('dialog').last();
    const checkbox = dialog.getByRole('checkbox');
    const accept = dialog.getByRole('button', { name: /^Accept/ }).last();

    // The checkbox unlocks only after the text is scrolled to the end
    await expect(async () => {
      await dialog.evaluate((node) => {
        for (const element of node.querySelectorAll('*')) {
          if (element.scrollHeight > element.clientHeight) {
            element.scrollTop = element.scrollHeight;
          }
        }
      });
      await expect(checkbox).toBeEnabled({ timeout: 1000 });
    }).toPass({ timeout: 30000 });

    await checkbox.check();
    await accept.click();
    await expect(dialog).toBeHidden({ timeout: 30000 });
  }

  async addBusiness(name, address) {
    await this.addNewBusiness.click();
    await expect(this.nameInput).toBeVisible();
    await this.nameInput.fill(name);
    await this.addressInput.fill(address);
    await this.acceptTerms();
    await this.addButton.click();
    await expect(this.page).toHaveURL(/\/dashboard/, { timeout: 60000 });
  }

  async switchTo(name) {
    await this.postponeTerms();

    if ((await this.currentName.innerText()).trim() !== name) {
      await this.switchButton.click();
      await this.page.getByText(name, { exact: true }).last().click();
    }

    await expect(this.currentName).toHaveText(name, { timeout: 30000 });
    await expect(this.page).toHaveURL(/\/dashboard/);
  }
}

module.exports = AddBusinessPage;

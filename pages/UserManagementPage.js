
const { expect } = require('@playwright/test');

class UserManagementPage {
  constructor(page) {
    this.page = page;

    this.addNewUserButton = page.getByRole('button', { name: 'Add New User' });
    this.searchInput = page.getByRole('textbox', { name: /^Search(…|\.\.\.)$/ });

    this.dialog = page.getByRole('dialog');
    this.emailInput = this.dialog.getByRole('textbox', { name: 'Email' });
    this.nameInput = this.dialog.getByRole('textbox', { name: 'Name' });
    this.nextButton = this.dialog.getByRole('button', { name: 'Next' });
    this.cancelButton = this.dialog.getByRole('button', { name: 'Cancel' });
    this.createUserButton = this.dialog.getByRole('button', { name: 'Create User' });
    this.designation = this.dialog.locator('ng-select');
    this.propertySearch = this.dialog.getByRole('searchbox', {
      name: 'Search properties',
    });
    this.roleHeading = this.dialog.getByText('What this person can do');
  }

  async open() {
    await this.page.goto('/settings/usermanagement/users');
    await expect(this.addNewUserButton).toBeVisible({ timeout: 30000 });
    // Wait for the list, so "no such user" checks are not passing on an empty table
    await expect(this.page.getByRole('row').nth(1)).toBeVisible({ timeout: 30000 });
  }

  roleCard(role) {
    return this.dialog.getByRole('radio').filter({ hasText: role });
  }

  // Emails are masked in the table, so users are found by name
  userRow(name) {
    return this.page.getByRole('row').filter({
      has: this.page.getByRole('cell', { name, exact: true }),
    });
  }

  async search(name) {
    await this.searchInput.fill(name);
  }

  async openAddUser() {
    await this.addNewUserButton.click();
    await expect(this.emailInput).toBeVisible();
  }

  async fillProfile(name, email) {
    await this.emailInput.fill(String(email).trim());
    await this.nameInput.fill(String(name).trim());
  }

  async addUser({ Name, Email, Role, Designation, PropertyName }) {
    await this.openAddUser();
    await this.fillProfile(Name, Email);
    await this.nextButton.click();

    await this.roleCard(Role).click();
    await expect(this.roleCard(Role)).toBeChecked();

    await this.designation.click();
    await this.page
      .getByRole('option', { name: Designation, exact: true })
      .click();

    // A Business Admin gets every property, so there is nothing to choose
    if (Role !== 'Business Admin') {
      await this.propertySearch.fill(PropertyName);

      const property = this.dialog
        .getByRole('option')
        .filter({ hasText: PropertyName })
        .first();

      await property.click();
      await expect(property).toHaveAttribute('aria-selected', 'true');
    }

    // Now and then the app ignores the first click ("Form is invalid") and
    // leaves the form open, so click again until the form closes
    await expect(async () => {
      if (await this.dialog.isVisible()) {
        await this.createUserButton.click();
      }
      await expect(this.dialog).toBeHidden({ timeout: 10000 });
    }).toPass({ intervals: [1000], timeout: 60000 });
  }

  async chooseAction(name, action) {
    await this.open();
    await this.search(name);
    await this.userRow(name).getByRole('button').last().click();
    await this.page.getByRole('menuitem', { name: action }).click();
  }

  async changeRole(name, role, propertyName) {
    await this.chooseAction(name, 'Edit');
    await this.nextButton.click();
    // Wait for the current role to load, or it overwrites the new choice
    await expect(this.dialog.getByRole('radio', { checked: true })).toBeVisible();
    await this.roleCard(role).click();
    await expect(this.roleCard(role)).toBeChecked();

    // Choose only the sheet's property, whatever was selected before
    if (role !== 'Business Admin') {
      await this.dialog.getByRole('button', { name: 'Clear', exact: true }).click();
      await this.propertySearch.fill(propertyName);
      const property = this.dialog
        .getByRole('option')
        .filter({ hasText: propertyName })
        .first();
      await property.click();
      await expect(property).toHaveAttribute('aria-selected', 'true');
    }

    await this.dialog.getByRole('button', { name: 'Save Changes' }).click();
    await expect(this.page.getByText('User updated successfully').first()).toBeVisible();
  }

  async deleteUser(name, email) {
    await this.chooseAction(name, 'Delete');
    const confirm = this.dialog.getByRole('button', { name: 'Delete', exact: true });
    await expect(confirm).toBeDisabled();
    await this.dialog.getByRole('textbox', { name: 'Enter email to confirm' }).fill(email);
    await confirm.click();

    // The success message can vanish before it is checked, so the user
    // missing from the list (with the dialog closed) also counts as deleted
    const toast = this.page.getByText('User deleted successfully').first();
    await expect(async () => {
      const shown = await toast.isVisible();
      const gone = !(await this.dialog.isVisible()) && (await this.userRow(name).count()) === 0;
      expect(shown || gone, 'User is deleted').toBe(true);
    }).toPass({ intervals: [500], timeout: 20000 });
  }

  // Removes a user left on the site by an earlier run that stopped halfway,
  // so a new run does not fail on "user already exists"
  async removeIfExists(name, email) {
    await this.open();
    await this.search(name);
    const found = await this.userRow(name)
      .first()
      .waitFor({ timeout: 3000 })
      .then(() => true, () => false);

    if (found) {
      await this.deleteUser(name, email);
      await this.open();
      await this.search(name);
    }
    await expect(this.userRow(name)).toHaveCount(0);
  }

  async expectStatus(name, status) {
    await this.open();
    await this.search(name);
    await expect(
      this.userRow(name).getByText(status, { exact: true })
    ).toBeVisible({ timeout: 30000 });
  }
}

module.exports = UserManagementPage;

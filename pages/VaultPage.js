import { expect } from '@playwright/test';
import path from 'path';

export class VaultPage {
  constructor(page) {
    this.page = page;

    // Navigation
    this.propertyMenu = page.getByRole('navigation').getByText('Property', { exact: true });
    this.propertySearch = page.getByRole('textbox', { name: 'Search…', exact: true });
    this.vaultMenu = page.getByRole('navigation').getByText('Vault', { exact: true });

    // Documents list
    this.addDocumentButton = page.getByRole('button', { name: 'Add Document', exact: true });
    this.documentSearch = page.getByPlaceholder(/Search title, ref no/);

    // Add Document form (dialog)
    this.dialog = page.locator('app-addnewdocument');
    this.browseFilesButton = this.dialog.getByRole('button', { name: 'Browse Files' });
    this.fileInput = this.dialog.locator('app-fileupload input[type="file"]');
    this.titleInput = this.dialog.getByRole('textbox', { name: 'Enter Title' });
    this.pocNameInput = this.dialog.getByRole('textbox', { name: 'Enter POC Name' });
    this.pocContactInput = this.dialog.getByPlaceholder('Enter POC Contact Number');
    this.pocEmailInput = this.dialog.getByRole('textbox', { name: 'Enter POC Email' });
    this.noExpiryToggle = this.dialog.locator('input#noExpiry');
    this.notesInput = this.dialog.getByRole('textbox', { name: 'Enter Notes' });
    this.submitButton = this.dialog.getByRole('button', { name: 'Add Document', exact: true });

    // "Add Location History" popup, shown after a document is saved
    this.locationDialog = page.getByRole('dialog', { name: 'Add Location History' });
  }

  // ---------------- NAVIGATION ----------------

  async openPropertyModule() {
    await expect(this.propertyMenu).toBeVisible({ timeout: 30000 });
    await this.propertyMenu.click();
    await expect(this.propertySearch).toBeVisible({ timeout: 15000 });
  }

  async searchAndOpenProperty(propertyName) {
    const name = this.required(propertyName, 'PropertyName');

    await this.propertySearch.fill(name);
    const heading = this.page.getByRole('heading', { name, exact: true });
    await expect(heading).toBeVisible({ timeout: 15000 });
    await heading.click();
    console.log(`Property opened: ${name}`);
  }

  async openVault() {
    await expect(this.vaultMenu).toBeVisible({ timeout: 30000 });
    await this.vaultMenu.click();
    await expect(this.addDocumentButton).toBeVisible({ timeout: 30000 });
  }

  // ---------------- HELPERS ----------------

  required(value, column) {
    const text = String(value ?? '').trim();
    if (!text) throw new Error(`${column} is missing in Vault sheet.`);
    return text;
  }

  escapeRegExp(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  // The ng-select bound to a form control, e.g. "categoryid"
  select(controlName) {
    return this.dialog.locator(`ng-select[formcontrolname="${controlName}"]`).getByRole('combobox');
  }

  async pickOption(dropdown, value, column) {
    const text = this.required(value, column);

    await dropdown.click();
    const option = this.page.getByRole('option', { name: text, exact: true });
    await expect(option).toBeVisible({ timeout: 15000 });
    await option.click();
  }

  // "28/11/2026" (DD/MM/YYYY)
  parseDate(value, column) {
    const match = this.required(value, column).match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
    if (!match) {
      throw new Error(`${column} must be DD/MM/YYYY, received: "${value}"`);
    }
    return new Date(Date.UTC(+match[3], +match[2] - 1, +match[1]));
  }

  // Picks the date of an Add Document field, identified by its form control name.
  async selectDate(controlName, value, column) {
    const toggle = this.dialog
      .locator(`xpath=.//input[@formcontrolname="${controlName}"]/following::mat-datepicker-toggle[1]`)
      .getByRole('button');
    const input = this.dialog.locator(`input[formcontrolname="${controlName}"]`);
    await this.pickDate(toggle, input, value, column);
  }

  async pickDate(toggle, input, value, column) {
    const date = this.parseDate(value, column);
    const label = `${date.getUTCDate()} ${date.toLocaleString('en-GB', {
      month: 'long',
      timeZone: 'UTC',
    })} ${date.getUTCFullYear()}`;

    await toggle.click();

    const calendar = this.page.locator('mat-calendar');
    await expect(calendar).toBeVisible({ timeout: 10000 });

    const dayButton = calendar.getByRole('button', { name: label, exact: true });

    // The calendar opens on the selected or current month; step towards the wanted one.
    const target = date.getUTCFullYear() * 12 + date.getUTCMonth();
    const now = new Date();
    const current = now.getFullYear() * 12 + now.getMonth();
    const stepButton = calendar.getByRole('button', {
      name: target < current ? 'Previous month' : 'Next month',
    });

    for (let i = 0; i < 36 && !(await dayButton.isVisible()); i++) {
      await stepButton.click();
    }

    await expect(dayButton, `${column} ${value} should be selectable`).toBeEnabled({
      timeout: 10000,
    });
    await dayButton.click();
    await expect(calendar).toBeHidden({ timeout: 10000 });
    await expect(input).not.toHaveValue('');
    console.log(`${column} selected: ${label}`);
  }

  // ---------------- ADD DOCUMENT FORM ----------------

  async clickAddDocument() {
    await this.addDocumentButton.click();
    await expect(this.titleInput).toBeVisible({ timeout: 15000 });
  }

  async uploadFile(filePath) {
    const value = this.required(filePath, 'FilePath');

    await expect(this.browseFilesButton).toBeVisible({ timeout: 15000 });
    await this.fileInput.setInputFiles(path.resolve(value));

    const upload = this.dialog.locator('app-fileupload');
    await expect(upload.getByText(path.basename(value)).first()).toBeVisible({ timeout: 60000 });
    await expect(upload.getByText('Upload complete').first()).toBeVisible({ timeout: 60000 });
  }

  // Project is optional on the form.
  async selectProject(projectName) {
    const name = String(projectName ?? '').trim();
    if (!name) return;

    await this.dialog.locator('app-subproject-select').getByRole('combobox').click();
    // Project options also show an icon and the phase, so match the name on its own line.
    const option = this.page
      .getByRole('option')
      .filter({ has: this.page.getByText(name, { exact: true }) });
    await expect(option).toBeVisible({ timeout: 15000 });
    await option.click();
  }

  async enterTitle(title) {
    const value = this.required(title, 'Title');
    await this.titleInput.fill(value);
    await expect(this.titleInput).toHaveValue(value);
  }

  async selectCategory(category) {
    await this.pickOption(this.select('categoryid'), category, 'Category');
  }

  // The type list depends on the selected category.
  async selectType(type) {
    await this.pickOption(this.select('typeid'), type, 'Type');
  }

  async fillOptional(input, value) {
    const text = String(value ?? '').trim();
    if (!text) return;
    await input.fill(text);
    await expect(input).toHaveValue(text);
  }

  async enterPocDetails(name, contact, email) {
    await this.fillOptional(this.pocNameInput, name);
    await this.fillOptional(this.pocContactInput, contact);
    await this.fillOptional(this.pocEmailInput, email);
  }

  // ExpiryDate is a date, or "No Expiry" to switch the toggle on.
  async setExpiry(value) {
    const text = this.required(value, 'ExpiryDate');

    if (/^no expiry$/i.test(text)) {
      await this.noExpiryToggle.check();
      await expect(this.noExpiryToggle).toBeChecked();
      return;
    }

    await this.selectDate('expiryDate', text, 'ExpiryDate');
  }

  async selectOptionalDate(controlName, value, column) {
    if (String(value ?? '').trim() === '') return;
    await this.selectDate(controlName, value, column);
  }

  // viewers: comma separated names added to the default viewer, e.g. "Anuradha"
  async selectViewers(viewers) {
    const names = String(viewers ?? '')
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean);

    const section = this.dialog.locator('app-viewers-section');

    for (const name of names) {
      const pattern = new RegExp('(^|\\s)' + this.escapeRegExp(name) + '(\\s|$)', 'i');
      const removeButton = section.getByRole('button', {
        name: new RegExp('^Remove ' + this.escapeRegExp(name) + '(\\s|$)', 'i'),
      });

      // Already selected (the logged-in user is added by default)
      if (await removeButton.count()) continue;

      await section.getByRole('combobox').click();
      const option = this.page.getByRole('option', { name: pattern }).first();
      await expect(option).toBeVisible({ timeout: 15000 });
      await option.click();
      await expect(removeButton.first()).toBeVisible();
      // Close the multi-select panel (Escape would close the whole dialog)
      await this.dialog.getByRole('heading', { name: 'Add Document' }).click();
    }
  }

  // Saving is successful when the app moves on to the "Add Location History" popup.
  async submit() {
    await expect(this.submitButton).toBeEnabled({ timeout: 15000 });
    await this.submitButton.click();

    await expect(this.locationDialog).toBeVisible({ timeout: 30000 });
    await expect(this.dialog).toBeHidden({ timeout: 30000 });
    console.log('Document saved.');
  }

  // ---------------- LOCATION HISTORY ----------------

  // Filled when HandedOverTo, HandedOverOn and StorageLocation are given,
  // cancelled when all three are empty.
  async completeLocationHistory(data) {
    const dialog = this.locationDialog;
    const columns = ['HandedOverTo', 'HandedOverOn', 'StorageLocation'];

    if (columns.every((c) => String(data[c] ?? '').trim() === '')) {
      await dialog.getByRole('button', { name: 'Cancel' }).click();
      await expect(dialog).toBeHidden({ timeout: 15000 });
      console.log('Location history skipped.');
      return;
    }

    const handedOverTo = this.required(data.HandedOverTo, 'HandedOverTo');
    const storage = this.required(data.StorageLocation, 'StorageLocation');
    // The Document dropdown lists the uploaded file names, not the document title.
    const fileName = path.basename(this.required(data.FilePath, 'FilePath'));

    await dialog.getByRole('combobox').first().click();
    await this.page
      .getByRole('option', { name: fileName, exact: true })
      .first()
      .click();

    await dialog.getByRole('textbox', { name: 'Enter Name' }).fill(handedOverTo);
    await this.pickDate(
      dialog.getByRole('button', { name: 'Open calendar' }),
      dialog.getByRole('textbox', { name: 'Select Date' }),
      data.HandedOverOn,
      'HandedOverOn'
    );
    await dialog.getByRole('textbox', { name: 'Enter Physical Storage' }).fill(storage);

    await dialog.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(dialog).toBeHidden({ timeout: 30000 });
    console.log('Location history added.');
  }

  // ---------------- VERIFY ----------------

  // The newest matching row must show the title with the selected type.
  async verifyDocumentListed(title, type) {
    const value = this.required(title, 'Title');

    await expect(this.documentSearch).toBeVisible({ timeout: 15000 });
    await this.documentSearch.fill(value);

    const row = this.page
      .getByRole('row')
      .filter({ has: this.page.getByText(value, { exact: true }) })
      .first();
    await expect(row, `Document "${value}" should be listed in the Vault`).toBeVisible({
      timeout: 30000,
    });
    // The list capitalises type names differently from the dropdown.
    await expect(row).toContainText(this.required(type, 'Type'), { ignoreCase: true });
    console.log(`Document "${value}" is listed in the Vault`);
  }

  async addDocument(data) {
    await this.clickAddDocument();
    await this.uploadFile(data.FilePath);
    await this.selectProject(data.ProjectName);
    await this.enterTitle(data.Title);
    await this.selectCategory(data.Category);
    await this.selectType(data.Type);
    await this.enterPocDetails(data.POCName, data.POCContact, data.POCEmail);
    await this.selectDate('issueDate', data.IssueDate, 'IssueDate');
    await this.setExpiry(data.ExpiryDate);
    await this.selectOptionalDate('renewalDate', data.RenewalDate, 'RenewalDate');
    await this.selectOptionalDate('reviewDate', data.ReviewDate, 'ReviewDate');
    await this.selectOptionalDate('nextActionDate', data.NextActionDate, 'NextActionDate');
    await this.selectViewers(data.Viewers);
    await this.fillOptional(this.notesInput, data.Notes);
    await this.submit();
    await this.completeLocationHistory(data);
    await this.verifyDocumentListed(data.Title, data.Type);
  }
}

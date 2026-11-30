import { expect } from '@playwright/test';
import { VaultPage } from './VaultPage.js';

// Document status checks in the Vault. Navigation and the Add Document form come from VaultPage.
export class VaultStatusPage extends VaultPage {
  constructor(page) {
    super(page);

    // Exact name: "Clear Filters" appears next to it once a filter is applied.
    this.filtersButton = page.getByRole('button', { name: 'Filters', exact: true });
    this.statusFilter = page.getByRole('menuitem', { name: /^Status/ });
    this.archivedCheckbox = page.getByRole('checkbox', { name: 'Archived', exact: true });
    this.applyFilterButton = page.getByRole('button', { name: 'Apply', exact: true });
  }

  // ---------------- TEST DATA ----------------

  // A code no earlier run has used. It goes in the notes, so that every check can tell
  // this run's documents from older ones with the same title.
  uniqueCode() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 4);
  }

  // Days from today (-1 is yesterday, 1 is tomorrow) as DD/MM/YYYY. Empty stays empty.
  dateFromToday(offset, column) {
    const text = String(offset ?? '').trim();
    if (!text) return '';

    if (!/^[+-]?\d+$/.test(text)) {
      throw new Error(`${column} must be a whole number of days from today, received: "${offset}"`);
    }

    const date = new Date();
    date.setDate(date.getDate() + Number(text));

    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    return `${day}/${month}/${date.getFullYear()}`;
  }

  // Turns the day offsets of a VaultStatus row into the dates VaultPage.addDocument expects.
  buildDocument(row, overrides = {}) {
    const data = { ...row, ...overrides };
    const date = (column) => this.dateFromToday(data[`${column}Offset`], `${column}Offset`);

    return {
      ...data,
      IssueDate: date('IssueDate'),
      ExpiryDate: date('ExpiryDate'),
      RenewalDate: date('RenewalDate'),
      ReviewDate: date('ReviewDate'),
      NextActionDate: date('NextActionDate'),
    };
  }

  // ---------------- DOCUMENTS LIST ----------------

  async searchDocument(title) {
    await expect(this.documentSearch).toBeVisible({ timeout: 15000 });
    await this.documentSearch.fill(this.required(title, 'Title'));
  }

  // The row with this title and these notes. Older documents may share the title.
  documentRow(title, notes) {
    return this.page
      .getByRole('row')
      .filter({ has: this.page.getByText(title, { exact: true }) })
      .filter({ has: this.page.getByText(this.required(notes, 'Notes'), { exact: true }) });
  }

  statusBadge(row) {
    return row.locator('.app-table-badge');
  }

  // The cell of a row under the given column header, e.g. "Action Date"
  async cell(row, columnName) {
    const headers = (await this.page.getByRole('columnheader').allTextContents()).map((h) =>
      h.trim()
    );
    const index = headers.indexOf(columnName);
    if (index < 0) {
      throw new Error(`Column "${columnName}" not found. Columns: ${headers.join(', ')}`);
    }
    return row.getByRole('cell').nth(index);
  }

  // Archived documents are hidden until the Status filter asks for them.
  async showArchivedDocuments() {
    await this.filtersButton.click();
    await this.statusFilter.click();
    await this.archivedCheckbox.check();
    await expect(this.archivedCheckbox).toBeChecked();

    // The status submenu covers the Apply button; the left arrow closes only the submenu.
    await this.archivedCheckbox.press('ArrowLeft');
    await expect(this.archivedCheckbox).toBeHidden();

    await this.applyFilterButton.click();
    await expect(this.applyFilterButton).toBeHidden();
    console.log('Showing archived documents.');
  }

  // ---------------- VERIFY ----------------

  // Before it is replaced, a document is listed once and is not archived.
  async verifyCurrentDocument(title, notes) {
    await this.searchDocument(title);

    const row = this.documentRow(title, notes);
    await expect(row, `"${title}" (${notes}) should be listed`).toHaveCount(1, { timeout: 30000 });
    await expect(this.statusBadge(row)).toBeVisible();
    await expect(this.statusBadge(row)).not.toHaveText(/archive/i);
  }

  // The newer document stays in the default list and the older one leaves it.
  async verifyOldDocumentReplaced(title, oldNotes, newNotes) {
    await this.verifyCurrentDocument(title, newNotes);

    await expect(
      this.documentRow(title, oldNotes),
      `Old document "${title}" should no longer be in the default list`
    ).toHaveCount(0, { timeout: 30000 });
  }

  async verifyDocumentArchived(title, oldNotes, newNotes, status) {
    const expected = this.required(status, 'ExpectedStatus');

    await this.showArchivedDocuments();
    await this.searchDocument(title);

    const oldRow = this.documentRow(title, oldNotes);
    await expect(oldRow, `Old document "${title}" should be archived`).toHaveCount(1, {
      timeout: 30000,
    });
    await expect(this.statusBadge(oldRow)).toHaveText(expected);
    await expect(
      this.documentRow(title, newNotes),
      `New document "${title}" should not be archived`
    ).toHaveCount(0);
    console.log(`Old document "${title}" has status ${expected}`);
  }

  async verifyDocumentStatus(data) {
    const title = this.required(data.Title, 'Title');
    const expected = this.required(data.ExpectedStatus, 'ExpectedStatus');

    await this.searchDocument(title);

    const row = this.documentRow(title, data.Notes);
    await expect(row, `"${title}" (${data.Notes}) should be listed`).toHaveCount(1, {
      timeout: 30000,
    });

    // Confirms each calendar filled the intended date field.
    await expect(await this.cell(row, 'Issued Date')).toHaveText(data.IssueDate);
    await expect(await this.cell(row, 'Action Date')).toHaveText(data.NextActionDate);
    await expect(await this.cell(row, 'Expiry Date')).toHaveText(data.ExpiryDate);

    await expect(
      this.statusBadge(row),
      `Next action ${data.NextActionDate}, expiry ${data.ExpiryDate}: status should be ${expected}`
    ).toHaveText(expected, { timeout: 30000 });
    console.log(
      `"${title}": next action ${data.NextActionDate}, expiry ${data.ExpiryDate}, status ${expected}`
    );
  }
}

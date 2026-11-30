import { expect } from '@playwright/test';
import path from 'path';

export class HubVersionPage {
  constructor(page) {
    this.page = page;

    // Navigation
    this.propertyMenu = page.getByRole('navigation').getByText('Property', { exact: true });
    this.propertySearch = page.getByRole('textbox', { name: 'Search…', exact: true });
    this.hubTab = page.getByRole('navigation').getByText('Hub', { exact: true });

    // Drawing list
    this.drawingSearch = page.getByRole('textbox', { name: 'Search drawings by title,' });

    // Drawing details
    this.newVersionButton = page.getByRole('button', { name: 'New Version' });

    // New version form
    this.fileInput = page.locator('#drawingFileUpload input[type="file"]');
    this.uploadComplete = page.locator('#drawingFileUpload .upload-complete').first();
    this.submitButton = page.locator('#drawingSubmitBtn');
    this.snackBar = page.locator('mat-snack-bar-container').first();
  }

  // ---------------- NAVIGATION ----------------

  async openPropertyModule() {
    await expect(this.propertyMenu).toBeVisible({ timeout: 30000 });
    await this.propertyMenu.click();
    await expect(this.propertySearch).toBeVisible({ timeout: 15000 });
  }

  async searchAndOpenProperty(propertyName) {
    const name = String(propertyName ?? '').trim();
    if (!name) throw new Error('PropertyName is missing in HubVersion sheet.');

    await this.propertySearch.fill(name);
    const heading = this.page.getByRole('heading', { name, exact: true });
    await expect(heading).toBeVisible({ timeout: 15000 });
    await heading.click();
    console.log(`Property opened: ${name}`);
  }

  async openHub() {
    await expect(this.hubTab).toBeVisible({ timeout: 15000 });
    await this.hubTab.click();
    await expect(this.drawingSearch).toBeVisible({ timeout: 15000 });
  }

  // ---------------- DRAWING ----------------

  async searchDrawing(title) {
    await this.drawingSearch.fill('');
    await this.drawingSearch.fill(title);
  }

  async openDrawing(title) {
    const drawingTitle = String(title ?? '').trim();
    if (!drawingTitle) throw new Error('DrawingTitle is missing in HubVersion sheet.');

    await this.searchDrawing(drawingTitle);

    const drawing = this.page.getByText(drawingTitle, { exact: true }).first();
    await expect(drawing).toBeVisible({ timeout: 20000 });
    await drawing.click();

    await expect(this.newVersionButton).toBeVisible({ timeout: 20000 });
    console.log(`Drawing opened: ${drawingTitle}`);
  }

  // Reads the "Current Version" badge once (title="Current Version", text "v1.0.3").
  async readVersionBadge() {
    const badge = this.page.getByTitle('Current Version', { exact: true });
    await expect(badge).toBeVisible({ timeout: 20000 });

    const text = (await badge.innerText()).replace(/\s+/g, ' ').trim();
    const match = text.match(/(\d+(?:\.\d+)+)/);

    if (!match) {
      throw new Error(`Could not read a version number from: "${text}"`);
    }
    return match[1];
  }

  // The badge briefly shows a default value ("v1.0.1") before the drawing data loads,
  // so only trust a value that stays the same for several consecutive reads.
  async getCurrentVersion() {
    let lastValue = null;
    let sameCount = 0;

    await expect
      .poll(
        async () => {
          const value = await this.readVersionBadge();
          sameCount = value === lastValue ? sameCount + 1 : 0;
          lastValue = value;
          return sameCount;
        },
        {
          message: 'Waiting for the Current Version badge to settle',
          intervals: [1000],
          timeout: 30000,
        }
      )
      .toBeGreaterThanOrEqual(2);

    console.log(`Current version: ${lastValue}`);
    return lastValue;
  }

  // ---------------- NEW VERSION ----------------

  async clickNewVersion() {
    await this.newVersionButton.click();
    await expect(this.fileInput).toBeAttached({ timeout: 15000 });
  }

  async uploadFile(filePath) {
    const value = String(filePath ?? '').trim();
    if (!value) throw new Error('FilePath is missing in HubVersion sheet.');

    await this.fileInput.setInputFiles(path.resolve(value));

    // Submit is rejected ("File is still uploading") until the upload finishes
    await expect(this.uploadComplete).toBeVisible({ timeout: 60000 });
  }

  async submit() {
    await expect(this.submitButton).toBeEnabled({ timeout: 15000 });

    // The UI shows "Upload complete" slightly before the app accepts a submit,
    // so retry while the app answers "File is still uploading".
    let alertText = '';
    for (let attempt = 1; attempt <= 5; attempt++) {
      await this.submitButton.click();

      await expect(this.snackBar).toBeVisible({ timeout: 30000 });
      alertText = (await this.snackBar.innerText()).replace(/\s+/g, ' ').trim();
      console.log(`Submit attempt ${attempt} alert: ${alertText}`);

      if (!/still uploading/i.test(alertText)) break;

      await expect(this.snackBar).toBeHidden({ timeout: 15000 });
      await this.page.waitForTimeout(1000);
    }

    expect(alertText, 'Submit should not end on an upload-in-progress alert').not.toMatch(
      /still uploading/i
    );
    await expect(this.snackBar).not.toHaveClass(/toast-error/);
    expect(alertText).toMatch(/success|added|created|uploaded|version/i);
  }

  // ---------------- VERIFY ----------------

  // Compares dotted versions segment by segment (1.0.10 > 1.0.2). Returns >0, 0 or <0.
  compareVersions(a, b) {
    const x = String(a).split('.').map(Number);
    const y = String(b).split('.').map(Number);
    for (let i = 0; i < Math.max(x.length, y.length); i++) {
      const diff = (x[i] || 0) - (y[i] || 0);
      if (diff !== 0) return diff;
    }
    return 0;
  }

  // Re-opens the drawing and checks the version moved on from oldVersion.
  async verifyVersionChanged(title, oldVersion) {
    // Make sure the submit dialog is gone before re-reading the details
    await expect(this.submitButton).toBeHidden({ timeout: 30000 });

    // Each attempt loads the drawing afresh, so a stale first load is retried
    let newVersion = oldVersion;
    await expect
      .poll(
        async () => {
          await this.page.reload();
          await this.openHub();
          await this.openDrawing(title);
          newVersion = await this.getCurrentVersion();
          return newVersion;
        },
        {
          message: `Version should change from ${oldVersion}`,
          intervals: [3000],
          timeout: 120000,
        }
      )
      .not.toBe(oldVersion);

    expect(
      this.compareVersions(newVersion, oldVersion),
      `Version ${newVersion} should be greater than ${oldVersion}`
    ).toBeGreaterThan(0);

    console.log(`Version changed: ${oldVersion} -> ${newVersion}`);
    return newVersion;
  }

  async addNewVersion(data) {
    const title = String(data.DrawingTitle).trim();

    await this.openDrawing(title);
    const oldVersion = await this.getCurrentVersion();

    await this.clickNewVersion();
    await this.uploadFile(data.FilePath);
    await this.submit();

    return this.verifyVersionChanged(title, oldVersion);
  }
}

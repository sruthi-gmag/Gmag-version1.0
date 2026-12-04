import { expect } from '@playwright/test';
import path from 'path';

export const SNAG_SEVERITIES = ['Critical', 'Major', 'Minor'];

// Compliance score of each status, as shown on the Change status dialog
export const SNAG_STATUS_SCORES = {
  Open: 0,
  'In Progress': 50,
  Closed: 75,
  Verified: 100,
  Rejected: 0,
  Reopened: 0,
};

// Statuses counted by the two dashboard cards that are named after statuses
const CLOSED_VERIFIED = ['Closed', 'Verified'];
const OPEN_IN_PROGRESS = ['Open', 'In Progress'];

// Statuses that can only be set with a photo and a comment
const EVIDENCE_NEEDED = {
  Closed: /Add at least one rectification photo to close this snag/,
  Reopened: /Add at least one photo to reopen this snag/,
};

// A failed soft check is reported but lets the test carry on
const softly = expect.configure({ soft: true });

// Quick "Target Date" buttons on the Add Snag form, as days or months from today
export const TARGET_DATE_CHOICES = {
  '3 days': { days: 3 },
  '1 week': { days: 7 },
  '2 weeks': { days: 14 },
  '1 month': { months: 1 },
};

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export class SnagPage {
  constructor(page) {
    this.page = page;

    // Navigation
    this.propertyMenu = page.getByRole('navigation').getByText('Property', { exact: true });
    this.propertySearch = page.getByRole('textbox', { name: 'Search…', exact: true });
    this.snagMenu = page.getByRole('navigation').getByText('Snag', { exact: true });

    // Snag list (also used by the dashboard tile lists)
    this.list = page.locator('app-snag-list');
    // The empty list shows a second "Add Snag" button
    this.addSnagButton = this.list.getByRole('button', { name: 'Add Snag', exact: true }).first();
    this.dashboardButton = this.list.getByRole('button', { name: 'Dashboard', exact: true });
    this.listBackButton = this.list.getByRole('button', { name: 'Go Back', exact: true });
    this.listCountPill = this.list.locator('.dl-count-pill');
    this.listSearch = this.list.getByPlaceholder(/Search snags by ID/);
    this.listRows = this.list.locator('tr.mat-mdc-row');
    this.emptyList = this.list.getByText('No matching snags found');

    // Snag dashboard
    this.dashboard = page.locator('app-snag-dashboard');

    // Add New Snag dialog
    this.dialog = page.locator('app-snag-form-dialog');
    this.snagNumberChip = this.dialog.locator('.snag-number-chip');
    this.fileInput = this.dialog.locator('input[type="file"]');
    this.descriptionInput = this.dialog.getByRole('textbox', { name: 'Describe the defect and what' });
    this.titleInput = this.dialog.getByRole('textbox', { name: 'Filled from the description;' });
    this.buildingInput = this.dialog.getByRole('textbox', { name: 'e.g. Part A' });
    this.locationInput = this.dialog.getByRole('textbox', { name: 'e.g. Level 3, master bathroom' });
    this.targetDateInput = this.dialog.locator('input[name="targetDate"]');
    this.openCalendarButton = this.dialog.getByRole('button', { name: 'Open calendar' });
    this.createButton = this.dialog.getByRole('button', { name: 'Create Snag' });

    // Snag detail page
    this.detail = page.locator('app-snag-detail');
    this.detailBackButton = this.detail.getByRole('button', { name: 'Go back', exact: true });
    this.changeStatusButton = this.detail.getByRole('button', { name: 'Change status' });
    this.moreActionsButton = this.detail.getByRole('button', { name: 'More actions' });

    // Change status dialog
    this.statusDialog = page.locator('app-snag-status-dialog');
    this.confirmStatusButton = this.statusDialog.getByRole('button', { name: 'Yes, change status' });
  }

  // ---------------- HELPERS ----------------

  required(value, column) {
    const text = String(value ?? '').trim();
    if (!text) throw new Error(`${column} is missing in Snag sheet.`);
    return text;
  }

  escapeRegExp(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  // "aswathy (Admin)" is shown as "aswathy" once the snag is saved
  personName(value) {
    return String(value).replace(/\s*\([^)]*\)\s*$/, '').trim();
  }

  validateSeverity(value) {
    const severity = this.required(value, 'Severity');
    if (!SNAG_SEVERITIES.includes(severity)) {
      throw new Error(`Severity must be one of: ${SNAG_SEVERITIES.join(', ')}. Received: "${value}"`);
    }
    return severity;
  }

  // ---------------- DATES (worked out from the run date) ----------------

  targetDate(choice, from = new Date()) {
    const text = this.required(choice, 'TargetDate');
    const offset = TARGET_DATE_CHOICES[text];
    if (!offset) {
      throw new Error(
        `TargetDate must be one of: ${Object.keys(TARGET_DATE_CHOICES).join(', ')}. Received: "${choice}"`
      );
    }
    return new Date(
      from.getFullYear(),
      from.getMonth() + (offset.months ?? 0),
      from.getDate() + (offset.days ?? 0)
    );
  }

  // 04/12/2026
  slashDate(date) {
    const dd = String(date.getDate()).padStart(2, '0');
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    return `${dd}/${mm}/${date.getFullYear()}`;
  }

  // 1 December 2026 (calendar day button)
  calendarLabel(date) {
    return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
  }

  // 04 Dec 2026 (snag detail page)
  detailDate(date) {
    const dd = String(date.getDate()).padStart(2, '0');
    return `${dd} ${MONTHS[date.getMonth()].slice(0, 3)} ${date.getFullYear()}`;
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

  async openSnagModule() {
    await expect(this.snagMenu).toBeVisible({ timeout: 30000 });
    await this.snagMenu.click();
    await expect(this.addSnagButton).toBeVisible({ timeout: 30000 });
  }

  async openDashboard() {
    await this.dashboardButton.click();
    await this.waitForDashboard();
  }

  async waitForDashboard() {
    // Placeholders are shown until all five tiles have their values
    await expect(this.dashboard.locator('.sq-kpi-value')).toHaveCount(5, { timeout: 60000 });
  }

  // The app keeps dashboard numbers for 10 minutes (its own saves clear them), so
  // changes made by other users only show up after pressing Refresh.
  async refreshDashboard() {
    await this.waitForDashboard();
    const refresh = this.dashboard.getByRole('button', { name: 'Refresh', exact: true });
    await refresh.click();
    // The button stays disabled while the numbers are being read again
    await expect(refresh).toBeEnabled({ timeout: 60000 });
    await this.waitForDashboard();
  }

  // Dashboard back arrow
  async backToList() {
    await this.dashboard.getByRole('button', { name: 'Back to snags' }).click();
    await expect(this.addSnagButton).toBeVisible({ timeout: 30000 });
  }

  // ---------------- DASHBOARD ----------------

  tile(label) {
    return this.dashboard.locator('.sq-kpi').filter({
      has: this.page.locator('.sq-kpi-label').getByText(label, { exact: true }),
    });
  }

  toNumber(text, label) {
    const number = Number(String(text).replace(/[%,\s]/g, ''));
    if (String(text).trim() === '' || Number.isNaN(number)) {
      throw new Error(`${label} on the dashboard is not a number: "${text}"`);
    }
    return number;
  }

  async tileValue(label) {
    const text = await this.tile(label).locator('.sq-kpi-value').innerText();
    return this.toNumber(text, label);
  }

  // Reads label -> count pairs from one of the breakdown cards
  async breakdown(rowSelector, labelSelector, valueSelector) {
    const pairs = await this.dashboard.locator(rowSelector).evaluateAll(
      (rows, [label, value]) =>
        rows.map((row) => [
          row.querySelector(label)?.textContent.trim(),
          row.querySelector(value)?.textContent.trim(),
        ]),
      [labelSelector, valueSelector]
    );
    return Object.fromEntries(pairs.map(([label, value]) => [label, this.toNumber(value, label)]));
  }

  async readDashboard() {
    await this.waitForDashboard();

    return {
      total: await this.tileValue('Total Snags'),
      closedVerified: await this.tileValue('Closed & Verified'),
      openInProgress: await this.tileValue('Open / In Progress'),
      critical: await this.tileValue('Critical Severity'),
      complianceRate: await this.tileValue('Compliance Rate'),
      severity: await this.breakdown('.sq-sev .sq-line', '.sq-line-label', '.sq-line-val'),
      status: await this.breakdown('.sq-bar-row', '.sq-bar-label', '.sq-bar-val'),
      category: await this.breakdown('.sq-legend li', '.lg-name', '.lg-val'),
      // The severity chart card now only says "Click to view", so the total comes from
      // the number beside the word "total" in Breakdown by Severity
      severityChartNote: `${
        (await this.dashboard
          .locator('xpath=.//strong[following-sibling::*[normalize-space()="total"]]')
          .first()
          .innerText()).trim()
      } total`,
    };
  }

  // The app's own rule (tooltip on the tile): the average score of all snags, where
  // Open = 0%. So a new open snag keeps the total score and raises the snag count by 1.
  expectedComplianceRate(before) {
    // Scores are multiples of 0.25, which removes the rounding of the displayed rate
    const totalScore = Math.round((before.complianceRate * before.total) / 25) / 4;
    return (totalScore * 100) / (before.total + 1);
  }

  async verifyDashboardAfterAdd(before, data) {
    const severity = this.validateSeverity(data.Severity);
    const category = this.required(data.Category, 'Category');
    const total = before.total + 1;

    // Give the dashboard time to pick up the new snag
    await expect
      .poll(() => this.tileValue('Total Snags'), {
        message: 'Total Snags should rise by 1 after adding a snag',
        timeout: 30000,
      })
      .toBe(total);

    const after = await this.readDashboard();
    console.log(`Dashboard after:  ${JSON.stringify(after)}`);

    expect.soft(after.closedVerified, 'Closed & Verified should not change').toBe(before.closedVerified);
    expect.soft(after.openInProgress, 'Open / In Progress should rise by 1').toBe(before.openInProgress + 1);
    expect
      .soft(after.critical, `Critical Severity after adding a ${severity} snag`)
      .toBe(before.critical + (severity === 'Critical' ? 1 : 0));

    const expectedRate = this.expectedComplianceRate(before);
    expect
      .soft(
        Math.abs(after.complianceRate - expectedRate),
        `Compliance Rate should be about ${expectedRate.toFixed(2)}%, dashboard shows ${after.complianceRate}%`
      )
      .toBeLessThanOrEqual(0.051);

    for (const name of SNAG_SEVERITIES) {
      expect
        .soft(after.severity[name], `Breakdown by Severity: ${name}`)
        .toBe(before.severity[name] + (name === severity ? 1 : 0));
    }

    for (const name of Object.keys(before.status)) {
      expect
        .soft(after.status[name], `Breakdown by Status: ${name}`)
        .toBe(before.status[name] + (name === 'Open' ? 1 : 0));
    }

    expect
      .soft(after.category[category], `By Category: ${category}`)
      .toBe((before.category[category] ?? 0) + 1);

    expect
      .soft(after.severityChartNote, 'Total shown on the Snags by Severity chart')
      .toContain(`${total} total`);

    return after;
  }

  // ---------------- TILE LISTS ----------------

  // Number in the list header; an empty list has no number
  async listCount() {
    if (await this.emptyList.isVisible()) return 0;
    if (!(await this.listRows.first().isVisible())) return null; // still loading
    if (!(await this.listCountPill.isVisible())) return null;
    return Number((await this.listCountPill.innerText()).trim());
  }

  row(snagId) {
    return this.listRows.filter({
      has: this.page.locator('.budget-id').getByText(snagId, { exact: true }),
    });
  }

  // Snag numbers on the page of the list now shown
  async listedIds() {
    const ids = await this.listRows.locator('.budget-id').allInnerTexts();
    return ids.map((id) => id.trim());
  }

  // Opens a dashboard tile, checks the list against the tile and returns to the dashboard
  async verifyTileList(label, snagId, shouldContain) {
    await this.waitForDashboard();
    const expected = label === 'Compliance Rate'
      ? await this.tileValue('Total Snags') // this tile opens the list of all snags
      : await this.tileValue(label);

    await this.verifyListBehind(this.tile(label), label, snagId, shouldContain, expected);
  }

  // Clicks a dashboard card or bar, checks the list it opens and returns to the dashboard.
  // Pass softly as "check" to report a wrong list and carry on.
  async verifyListBehind(opener, label, snagId, shouldContain, expected, check = expect) {
    await opener.click();
    await expect(this.listBackButton).toBeVisible({ timeout: 30000 });

    await check
      .poll(() => this.listCount(), {
        message: `"${label}" list should show ${expected} snag(s)`,
        timeout: 30000,
      })
      .toBe(expected);

    const shown = await this.listCount();
    if (shown > 0) {
      // Search so that the snag is found even when the list has several pages
      await this.listSearch.fill(snagId);
    }

    if (shouldContain) {
      // Wait until the search has been applied, leaving only this snag
      await check
        .poll(() => this.listedIds(), {
          message: `${snagId} should be in the "${label}" list`,
          timeout: 15000,
        })
        .toEqual([snagId]);
    } else if (shown > 0) {
      await check(this.emptyList, `${snagId} should not be in the "${label}" list`).toBeVisible({
        timeout: 15000,
      });
    }

    const found = (await this.listedIds()).includes(snagId);
    console.log(
      `"${label}" list: ${shown} snag(s) (expected ${expected}), ` +
        `${snagId} ${found ? 'listed' : 'not listed'} (expected ${shouldContain ? 'listed' : 'not listed'})`
    );

    await this.listBackButton.click();
    await this.waitForDashboard();
  }

  async verifyAllTileLists(snagId, severity) {
    await this.verifyTileList('Total Snags', snagId, true);
    await this.verifyTileList('Closed & Verified', snagId, false);
    await this.verifyTileList('Open / In Progress', snagId, true);
    await this.verifyTileList('Critical Severity', snagId, this.validateSeverity(severity) === 'Critical');
    await this.verifyTileList('Compliance Rate', snagId, true);
  }

  // ---------------- ADD SNAG FORM ----------------

  // Returns the number the app is about to give the new snag, e.g. "SNG-007"
  async clickAddSnag() {
    await this.addSnagButton.click();
    await expect(this.descriptionInput).toBeVisible({ timeout: 15000 });
    await expect(this.snagNumberChip).toHaveText(/SNG-\d+/, { timeout: 15000 });
    return (await this.snagNumberChip.innerText()).trim();
  }

  // The file starts uploading as soon as it is chosen
  async uploadFile(filePath) {
    const value = this.required(filePath, 'FilePath');

    await this.fileInput.setInputFiles(path.resolve(value));

    const preview = this.dialog.locator(`img[alt="${path.basename(value)}"], img[src*="snag-list"]`);
    await expect(preview.first(), 'Uploaded photo should be shown on the form').toBeVisible({
      timeout: 90000,
    });
    await expect(this.dialog.getByText(/Uploading \d+ file/)).toBeHidden({ timeout: 90000 });
    console.log(`File uploaded: ${value}`);
  }

  // Left on "All Projects" when ProjectName is empty
  async selectProject(projectName) {
    const name = String(projectName ?? '').trim();
    if (!name) return;

    const select = this.dialog.locator('app-subproject-select');
    await select.getByRole('combobox').click();
    // Project options also show an icon and the phase, so match the name on its own line
    const option = this.page
      .getByRole('option')
      .filter({ has: this.page.getByText(name, { exact: true }) });
    await expect(option).toBeVisible({ timeout: 15000 });
    await option.click();
    await expect(select.locator('.ng-value')).toContainText(name);
  }

  // The ng-select with this form name, e.g. "category"
  select(name) {
    return this.dialog.locator(`ng-select[name="${name}"]`);
  }

  async pickOption(name, value, column) {
    const text = this.required(value, column);
    const dropdown = this.select(name);
    const option = this.page.getByRole('option', {
      name: new RegExp('^\\s*' + this.escapeRegExp(text) + '\\s*$'),
    });

    // Member lists load from the server and can be empty when first opened
    await expect(async () => {
      if (!(await option.isVisible())) await dropdown.getByRole('combobox').click();
      await expect(option).toBeVisible({ timeout: 4000 });
    }).toPass({ timeout: 30000 });

    await option.click();
    await expect(dropdown.locator('.ng-value')).toContainText(this.personName(text));
  }

  async selectSeverity(value) {
    const severity = this.validateSeverity(value);
    const chip = this.dialog.getByRole('button', { name: severity, exact: true });
    await chip.click();
    await expect(chip).toHaveClass(/\bactive\b/);
  }

  // Picks the run date in the calendar, then the quick button (e.g. "3 days"),
  // which sets the target date counted from the run date.
  async selectTargetDate(choice) {
    const today = new Date();
    const target = this.targetDate(choice, today);

    await this.openCalendarButton.click();
    const calendar = this.page.locator('mat-calendar');
    await calendar.getByRole('button', { name: this.calendarLabel(today), exact: true }).click();
    await expect(calendar).toBeHidden({ timeout: 10000 });
    await expect(this.targetDateInput).toHaveValue(this.slashDate(today));

    await this.dialog.getByRole('button', { name: String(choice).trim(), exact: true }).click();
    await expect(this.targetDateInput).toHaveValue(this.slashDate(target));
    console.log(`Target date (${choice}): ${this.slashDate(target)}`);
    return target;
  }

  // Participants: comma separated, e.g. "aswathy (Admin), Dhanush (Architect)"
  async selectParticipants(participants) {
    const names = String(participants ?? '')
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean);

    for (const name of names) {
      await this.pickOption('participantsSelection', name, 'Participants');
      // The multi-select stays open, so click the dialog heading to close it
      await this.dialog.locator('.header-subtitle').click();
      await expect(this.page.getByRole('option')).toHaveCount(0);
    }
  }

  // Fills the form and saves it. Returns the new snag's number and dates.
  async addSnag(data) {
    const snagId = await this.clickAddSnag();

    await this.uploadFile(data.FilePath);
    await this.selectProject(data.ProjectName);

    const description = this.required(data.Description, 'Description');
    const title = this.required(data.Title, 'Title');
    await this.descriptionInput.fill(description);
    await this.titleInput.fill(title);

    await this.selectSeverity(data.Severity);
    await this.buildingInput.fill(this.required(data.Building, 'Building'));
    await this.locationInput.fill(this.required(data.Location, 'Location'));
    await this.pickOption('category', data.Category, 'Category');
    await this.pickOption('trade', data.Trade, 'Trade');
    await this.pickOption('assignedToSelection', data.AssignTo, 'AssignTo');
    const targetDate = await this.selectTargetDate(data.TargetDate);
    await this.selectParticipants(data.Participants);

    // The description fills the title by itself; make sure the sheet's title is kept
    await expect(this.titleInput).toHaveValue(title);
    await expect(this.descriptionInput).toHaveValue(description);

    const createdDate = new Date();
    await this.createButton.click();
    await expect(this.dialog).toBeHidden({ timeout: 60000 });
    console.log(`Snag ${snagId} created.`);

    return { snagId, targetDate, createdDate };
  }

  // ---------------- VERIFY THE NEW SNAG ----------------

  async verifySnagListed(created, data) {
    const row = this.row(created.snagId);
    await expect(row, `${created.snagId} should be in the snag list`).toBeVisible({ timeout: 30000 });

    await expect(row.locator('.cell-title')).toHaveText(this.required(data.Title, 'Title'));
    if (String(data.ProjectName ?? '').trim()) {
      await expect(row.locator('.cell-project-badge')).toContainText(String(data.ProjectName).trim());
    }
    await expect(row.locator('.mat-column-timeline')).toContainText(this.slashDate(created.targetDate));
    await expect(row.locator('.mat-column-assignedTo')).toContainText(this.personName(data.AssignTo));
    await expect(row.locator('.mat-column-severity')).toHaveText(this.validateSeverity(data.Severity));
    await expect(row.locator('.mat-column-createdAt')).toContainText(this.slashDate(created.createdDate));
    await expect(row.locator('.mat-column-media img')).toBeVisible();
    console.log(`${created.snagId} is listed with the entered details`);
  }

  async openSnag(snagId) {
    await this.row(snagId).locator('.budget-id').click();
    await expect(this.detail.locator('.sd-id')).toHaveText(snagId, { timeout: 30000 });
  }

  async verifySnagDetails(created, data) {
    const header = this.detail.locator('.sd-title');
    await expect(header).toContainText(this.required(data.Title, 'Title'));
    await expect(header.locator('.sd-chip.status')).toHaveText('Open');
    await expect(header.locator('.sd-chip.sev')).toContainText(this.validateSeverity(data.Severity));
    await expect(header).toContainText(this.required(data.Category, 'Category'));
    if (String(data.ProjectName ?? '').trim()) {
      await expect(header).toContainText(String(data.ProjectName).trim());
    }

    const kpi = (label) =>
      this.detail
        .locator('.sd-kpi')
        .filter({ has: this.page.getByText(label, { exact: true }) })
        .locator('.sd-kpi-value');
    await expect(kpi('Compliance')).toHaveText('0%');
    await expect(kpi('Target date')).toHaveText(this.detailDate(created.targetDate));
    await expect(kpi('Photos')).toHaveText('1');
    await expect(kpi('Assigned to')).toHaveText(this.personName(data.AssignTo));

    await expect(this.detail.locator('.sd-text')).toHaveText(this.required(data.Description, 'Description'));
    await expect(this.detail.getByRole('img', { name: path.basename(data.FilePath) })).toBeVisible();

    const field = (label) =>
      this.detail
        .locator('.sd-kv > div')
        .filter({ has: this.page.locator('dt').getByText(label, { exact: true }) })
        .locator('dd');
    await expect(field('Building / Block')).toHaveText(this.required(data.Building, 'Building'));
    await expect(field('Trade')).toHaveText(this.required(data.Trade, 'Trade'));
    await expect(field('Location')).toHaveText(this.required(data.Location, 'Location'));

    for (const name of String(data.Participants ?? '').split(',').filter((v) => v.trim())) {
      await expect(field('Participants')).toContainText(this.personName(name));
    }
    console.log(`${created.snagId} details match the Snag sheet`);
  }

  async closeSnag() {
    // A snag with a long history makes the page scroll, and the back button can end up
    // under the top bar, which then catches the click. Centre it before clicking.
    await this.detailBackButton.evaluate((button) =>
      button.scrollIntoView({ block: 'center', inline: 'center' })
    );
    await this.detailBackButton.click();
    await expect(this.addSnagButton).toBeVisible({ timeout: 30000 });
  }

  // ---------------- CHANGE STATUS ----------------

  validateStatus(value, column = 'ChangeTo') {
    const status = this.required(value, column);
    if (!(status in SNAG_STATUS_SCORES)) {
      throw new Error(
        `${column} must be one of: ${Object.keys(SNAG_STATUS_SCORES).join(', ')}. Received: "${value}"`
      );
    }
    return status;
  }

  async openSnagFromDashboard(snagId) {
    await this.backToList();
    await this.listSearch.fill(snagId);
    await this.openSnag(snagId);
  }

  // Reopening needs photos and a reason, so the Edit form must not allow it
  async verifyReopenedNotInEdit() {
    await this.moreActionsButton.click();
    await this.page.getByRole('menuitem', { name: /Edit snag/ }).click();
    await expect(this.descriptionInput).toBeVisible({ timeout: 15000 });
    await softly(
      this.dialog.getByRole('button', { name: 'Reopened', exact: true }),
      'Reopened should not be selectable on the Edit Snag form'
    ).toBeDisabled();
    await this.dialog.getByRole('button', { name: 'Cancel' }).click();
    await expect(this.dialog).toBeHidden({ timeout: 15000 });
    console.log('Edit Snag form checked: Reopened is disabled');
  }

  // step: one row of the SnagStatus sheet. Starts and ends on the snag detail page.
  async changeStatus(from, step) {
    const to = this.validateStatus(step.ChangeTo);
    const dialog = this.statusDialog;
    const option = (status) =>
      dialog.locator('.ss-opt').filter({ has: this.page.getByText(status, { exact: true }) });

    await this.changeStatusButton.click();
    await expect(dialog.locator('.ss-label b')).toHaveText(from, { timeout: 15000 });
    await softly(option(from), `The current status "${from}" should not be selectable`).toBeDisabled();
    for (const [status, score] of Object.entries(SNAG_STATUS_SCORES)) {
      await softly(option(status).locator('small'), `Score shown for ${status}`).toHaveText(`${score}%`);
    }
    await option(to).click();

    const submit = dialog.getByRole('button', { name: 'Submit', exact: true });
    let comment = '';

    if (EVIDENCE_NEEDED[to]) {
      const filePath = this.required(step.FilePath, 'FilePath');
      comment = this.required(step.Remarks, 'Remarks');

      // Nothing entered: the app must ask for a photo
      await submit.click();
      await softly(dialog).toContainText(EVIDENCE_NEEDED[to]);
      await expect(this.confirmStatusButton, `${to} needs a photo`).toBeHidden();

      await dialog.locator('input[type="file"]').setInputFiles(path.resolve(filePath));
      await expect(dialog.locator('.ss-thumb img')).toBeVisible({ timeout: 90000 });
      await expect(dialog.getByText(/Uploading/)).toBeHidden({ timeout: 90000 });

      // Photo but no comment: the app must still not ask for confirmation
      await submit.click();
      await softly(dialog).toContainText(/to (close|reopen) this snag/);
      await expect(this.confirmStatusButton, `${to} needs a comment`).toBeHidden();

      await dialog.locator('textarea').fill(comment);
    }

    await submit.click();
    await expect(dialog).toContainText(`Change status from ${from} to ${to}?`, { timeout: 15000 });
    await this.confirmStatusButton.click();
    await expect(dialog).toBeHidden({ timeout: 60000 });
    // The dialog closes before the change is saved. Wait for the app's message, because
    // a dashboard opened earlier keeps showing the old numbers.
    await expect(this.page.getByText(`Status updated to ${to}`)).toBeVisible({ timeout: 60000 });

    // The detail page shows the new status, its score and a history entry
    await expect(this.detail.locator('.sd-chip.status')).toHaveText(to, { timeout: 30000 });
    await softly(
      this.detail
        .locator('.sd-kpi')
        .filter({ has: this.page.getByText('Compliance', { exact: true }) })
        .locator('.sd-kpi-value')
    ).toHaveText(`${SNAG_STATUS_SCORES[to]}%`);

    const history = {
      Closed: /^Closed with 1 rectification photo/,
      Reopened: /^Reopened with 1 photo/,
    }[to] ?? `Status: ${from} → ${to}`;
    await softly(this.detail.locator('.sd-hist-title').first(), 'Latest history entry').toHaveText(history);

    if (comment) {
      await softly(this.detail.locator('.sd-remarks').filter({ hasText: comment })).toBeVisible();
    }
    console.log(`Status changed: ${from} -> ${to}`);
  }

  // What the dashboard should show once one snag has moved from one status to another
  expectedAfterStatusChange(before, from, to) {
    const status = { ...before.status };
    status[from] -= 1;
    status[to] += 1;

    const moved = (group) => Number(group.includes(to)) - Number(group.includes(from));
    const totalScore = Object.entries(status).reduce(
      (sum, [name, count]) => sum + count * SNAG_STATUS_SCORES[name],
      0
    );

    return {
      ...before,
      status,
      closedVerified: before.closedVerified + moved(CLOSED_VERIFIED),
      openInProgress: before.openInProgress + moved(OPEN_IN_PROGRESS),
      complianceRate: totalScore / before.total,
    };
  }

  statusCount(values, statuses) {
    return statuses.reduce((sum, name) => sum + values.status[name], 0);
  }

  async verifyDashboardAfterStatusChange(before, from, to) {
    const change = `[${from} to ${to}]`;
    const expected = this.expectedAfterStatusChange(before, from, to);

    await this.waitForDashboard();
    // Give the dashboard time to pick up the new status
    await softly
      .poll(
        async () => (await this.breakdown('.sq-bar-row', '.sq-bar-label', '.sq-bar-val'))[to],
        { message: `${change} Breakdown by Status: ${to} should rise by 1`, timeout: 30000 }
      )
      .toBe(expected.status[to]);

    const after = await this.readDashboard();
    console.log(`${change} Dashboard before: ${JSON.stringify(before)}`);
    console.log(`${change} Dashboard after:  ${JSON.stringify(after)}`);

    softly(after.total, `${change} Total Snags should not change`).toBe(expected.total);
    softly(after.closedVerified, `${change} Closed & Verified card`).toBe(expected.closedVerified);
    softly(after.openInProgress, `${change} Open / In Progress card`).toBe(expected.openInProgress);
    softly(after.critical, `${change} Critical Severity card should not change`).toBe(expected.critical);
    softly(
      Math.abs(after.complianceRate - expected.complianceRate),
      `${change} Compliance Rate should be about ${expected.complianceRate.toFixed(2)}%, ` +
        `dashboard shows ${after.complianceRate}%`
    ).toBeLessThanOrEqual(0.051);

    for (const name of Object.keys(SNAG_STATUS_SCORES)) {
      softly(after.status[name], `${change} Breakdown by Status: ${name}`).toBe(expected.status[name]);
    }
    softly(after.severity, `${change} Breakdown by Severity should not change`).toEqual(expected.severity);
    softly(after.category, `${change} By Category should not change`).toEqual(expected.category);

    // The two status cards must agree with the status bars on the same dashboard
    softly(
      after.closedVerified,
      `${change} Closed & Verified card should equal Closed (${after.status.Closed}) + ` +
        `Verified (${after.status.Verified}) in the status breakdown`
    ).toBe(this.statusCount(after, CLOSED_VERIFIED));
    softly(
      after.openInProgress,
      `${change} Open / In Progress card should equal Open (${after.status.Open}) + ` +
        `In Progress (${after.status['In Progress']}) in the status breakdown`
    ).toBe(this.statusCount(after, OPEN_IN_PROGRESS));

    return after;
  }

  // The lists behind all five cards, and behind the bar of the new status.
  // Expected counts come from the values captured before the change.
  async verifyListsAfterStatusChange(snagId, before, from, to, severity) {
    const expected = this.expectedAfterStatusChange(before, from, to);
    const lists = [
      ['Total Snags', true, expected.total],
      ['Closed & Verified', CLOSED_VERIFIED.includes(to), this.statusCount(expected, CLOSED_VERIFIED)],
      ['Open / In Progress', OPEN_IN_PROGRESS.includes(to), this.statusCount(expected, OPEN_IN_PROGRESS)],
      ['Critical Severity', this.validateSeverity(severity) === 'Critical', expected.critical],
      ['Compliance Rate', true, expected.total],
    ];

    for (const [label, shouldContain, count] of lists) {
      await this.verifyListBehind(
        this.tile(label), `[${from} to ${to}] ${label}`, snagId, shouldContain, count, softly
      );
    }

    const bar = this.dashboard.locator('.sq-bar-row').filter({
      has: this.page.locator('.sq-bar-label').getByText(to, { exact: true }),
    });
    await this.verifyListBehind(
      bar, `[${from} to ${to}] ${to} status bar`, snagId, true, expected.status[to], softly
    );
  }
}

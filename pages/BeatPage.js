import { expect } from '@playwright/test';

export class BeatPage {
  constructor(page) {
    this.page = page;

    // Navigation
    this.propertyMenu = page.getByRole('navigation').getByText('Property', { exact: true });
    this.propertySearch = page.getByRole('textbox', { name: 'Search…', exact: true });
    this.beatMenu = page.getByRole('navigation').getByText('Beat Management', { exact: true });

    // Beat list
    this.addBeatButton = page.getByRole('button', { name: 'Add Beat' });

    // Beat form
    this.projectDropdown = page.locator('#beatSubprojectSelect').getByRole('combobox');
    this.beatTitleInput = page.getByRole('textbox', { name: 'Beat Title *' });
    this.templateDropdown = page.locator('#beatTemplateSelect').getByRole('combobox');
    this.calendarButtons = page.getByRole('button', { name: 'Open calendar' });
    this.incrementTimesButton = page.locator('#beatIncrementTimesBtn');
    this.optionsList = page.getByRole('listbox', { name: 'Options List' });
    this.doneButton = page.getByRole('button', { name: 'Done' });
    this.createBeatButton = page.locator('#beatSubmitBtn');

    // Time buttons of every slot, e.g. "09 : 00 AM"
    this.slotTimeButtons = page.getByRole('button', {
      name: /^\d{1,2}\s*:\s*\d{2}\s*(AM|PM)$/,
    });

    // Slot tabs, e.g. "Slot 1 08:00AM"
    this.slotTabs = page.getByRole('button', { name: /^Slot \d+/ });

    // Time picker: three scrolling wheels - Hour (01-12), Minute (00-59), Period (AM/PM)
    this.timeWheels = page.locator('.tp-wheel-body');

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
    if (!name) throw new Error('PropertyName is missing in Beat sheet.');

    await this.propertySearch.fill(name);
    const heading = this.page.getByRole('heading', { name, exact: true });
    await expect(heading).toBeVisible({ timeout: 15000 });
    await heading.click();
    console.log(`Property opened: ${name}`);
  }

  async openBeatManagement() {
    await expect(this.beatMenu).toBeVisible({ timeout: 15000 });
    await this.beatMenu.click();
    await expect(this.addBeatButton).toBeVisible({ timeout: 15000 });
  }

  // ---------------- FORM HELPERS ----------------

  escapeRegExp(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  // Option names can carry extra text (e.g. "Taj project Phase"), so match on the leading text.
  async selectOption(dropdown, value) {
    const text = String(value ?? '').trim();
    if (!text) throw new Error('Dropdown value is missing in Beat sheet.');

    await dropdown.click();
    const option = this.page
      .getByRole('option', {
        name: new RegExp('^' + this.escapeRegExp(text) + '(\\s|$)', 'i'),
      })
      .first();
    await expect(option).toBeVisible({ timeout: 15000 });
    await option.click();
  }

  // ---------------- BEAT FORM ----------------

  async clickAddBeat() {
    await this.addBeatButton.click();
    await expect(this.beatTitleInput).toBeVisible({ timeout: 15000 });
  }

  async selectProject(projectName) {
    await this.selectOption(this.projectDropdown, projectName);
  }

  async enterBeatTitle(title) {
    const value = String(title ?? '').trim();
    if (!value) throw new Error('BeatTitle is missing in Beat sheet.');
    await this.beatTitleInput.fill(value);
    await expect(this.beatTitleInput).toHaveValue(value);
  }

  async selectTemplate(templateName) {
    await this.selectOption(this.templateDropdown, templateName);
  }

  // frequency: Once | Daily | Weekly | Monthly | Custom
  async selectFrequency(frequency) {
    const value = String(frequency ?? '').trim();
    if (!value) throw new Error('Frequency is missing in Beat sheet.');

    await this.page.getByRole('button', { name: value, exact: true }).click();
  }

  // "26/11/2026" (DD/MM/YYYY) or an Excel serial number
  parseDate(value) {
    if (typeof value === 'number') {
      return new Date(Date.UTC(1899, 11, 30) + value * 24 * 60 * 60 * 1000);
    }

    const match = String(value ?? '')
      .trim()
      .match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
    if (!match) {
      throw new Error(`Date must be DD/MM/YYYY, received: "${value}"`);
    }
    return new Date(Date.UTC(+match[3], +match[2] - 1, +match[1]));
  }

  // Picks a date in one of the form's calendars ('Open calendar' button 0 = start, 1 = end).
  async selectDate(calendarIndex, value, label) {
    const date = this.parseDate(value);
    const dd = String(date.getUTCDate()).padStart(2, '0');
    const mm = String(date.getUTCMonth() + 1).padStart(2, '0');
    const yyyy = date.getUTCFullYear();
    const dayLabel = `${dd}/${mm}/${yyyy}`;

    await this.calendarButtons.nth(calendarIndex).click();

    const dayButton = this.page.getByRole('button', { name: dayLabel });
    const nextMonth = this.page.getByRole('button', { name: 'Next month' });
    const previousMonth = this.page.getByRole('button', { name: 'Previous month' });

    // Move towards the wanted month until the day is on screen (max 24 months)
    const target = date.getUTCFullYear() * 12 + date.getUTCMonth();
    const now = new Date();
    const current = now.getFullYear() * 12 + now.getMonth();
    const stepButton = target < current ? previousMonth : nextMonth;

    for (let i = 0; i < 24 && !(await dayButton.first().isVisible()); i++) {
      await stepButton.click();
    }

    await expect(dayButton.first()).toBeVisible({ timeout: 10000 });
    await dayButton.first().click();
    console.log(`${label} date selected: ${dayLabel}`);
  }

  // StartDate is optional: when empty the form's default start date is kept.
  async selectStartDate(value) {
    if (String(value ?? '').trim() === '') return;
    await this.selectDate(0, value, 'Start');
  }

  async selectEndDate(value) {
    await this.selectDate(1, value, 'End');
  }

  // The form starts with one slot; each click on "+" adds one more.
  async setSlotCount(count) {
    const wanted = Number(count);
    if (!Number.isInteger(wanted) || wanted < 1) {
      throw new Error(`SlotCount must be a whole number >= 1, received: "${count}"`);
    }

    for (let i = 1; i < wanted; i++) {
      await this.incrementTimesButton.click();
    }

    await expect(this.slotTimeButtons).toHaveCount(wanted, { timeout: 10000 });
  }

  // time: "08:00 AM"
  async setSlotTime(index, time) {
    const match = String(time ?? '')
      .trim()
      .match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (!match) {
      throw new Error(`Slot time must look like "08:00 AM", received: "${time}"`);
    }

    const hour = match[1].padStart(2, '0');
    const minute = match[2];
    const meridiem = match[3].toUpperCase();

    await this.slotTimeButtons.nth(index).click();
    await expect(this.timeWheels).toBeVisible({ timeout: 10000 });

    // Hour wheel comes first in the DOM, so "08" -> first match.
    // Minute names can repeat hour names ("08"), the minute wheel comes later -> last match.
    await this.timeWheels.getByRole('button', { name: hour, exact: true }).first().click();
    await this.timeWheels.getByRole('button', { name: minute, exact: true }).last().click();
    await this.timeWheels.getByRole('button', { name: meridiem, exact: true }).click();

    await this.doneButton.click();
    await expect(this.timeWheels).toBeHidden({ timeout: 10000 });
  }

  // Locates the "people" selector of the open slot: the one still showing its
  // placeholder, or already holding chips ("×Anuradha×").
  peopleSelect() {
    return this.page
      .locator('ng-select')
      .filter({ hasText: /Add people…|×[^×]+×/ })
      .first()
      .getByRole('combobox');
  }

  // people: comma separated names, e.g. "Anuradha,aswathy"
  async assignPeopleToSlot(slotNumber, people) {
    const names = String(people ?? '')
      .split(',')
      .map((n) => n.trim())
      .filter(Boolean);

    if (!names.length) return;

    await this.slotTabs.nth(slotNumber - 1).click();

    for (const name of names) {
      await this.peopleSelect().click();
      const option = this.optionsList.getByText(name, { exact: true }).first();
      await expect(option).toBeVisible({ timeout: 15000 });
      await option.click();
    }

    // Close the dropdown panel
    await this.page.keyboard.press('Escape');
  }

  // slotTimes: "08:00 AM|10:00 AM"   slotPeople: "Anuradha,aswathy|Anuradha"
  async configureSlots(slotTimes, slotPeople) {
    const times = String(slotTimes ?? '').split('|').map((t) => t.trim()).filter(Boolean);
    const people = String(slotPeople ?? '').split('|').map((p) => p.trim());

    for (const [i, time] of times.entries()) {
      await this.setSlotTime(i, time);
    }

    for (const [i, names] of people.entries()) {
      await this.assignPeopleToSlot(i + 1, names);
    }
  }

  // ---------------- SUBMIT & VERIFY ----------------

  async createBeat() {
    await expect(this.createBeatButton).toBeEnabled({ timeout: 15000 });
    await this.createBeatButton.click();

    await expect(this.snackBar).toBeVisible({ timeout: 30000 });
    const alertText = (await this.snackBar.innerText()).replace(/\s+/g, ' ').trim();
    console.log(`Completion alert: ${alertText}`);

    await expect(this.snackBar).not.toHaveClass(/toast-error/);
    expect(alertText).toMatch(/success|created|added/i);

    await expect(this.beatTitleInput).toBeHidden({ timeout: 30000 });
  }

  // The beat is not on the Analytics dashboard ("Today's Beats" may show 0), it is in the Beat List.
  async openBeatList() {
    await this.page.goto('/beat-management/list');
    await expect(
      this.page.getByText('Beat Title', { exact: true })
    ).toBeVisible({ timeout: 30000 });
  }

  // Beat List row for a title. The title cell also holds the reference button ("BT-0011"),
  // so match on the start of the row text; the word boundary stops "Beat 2" matching "Beat 20".
  beatRow(title) {
    return this.page
      .getByRole('row')
      .filter({ hasText: new RegExp('^\\s*' + this.escapeRegExp(title) + '\\b') });
  }

  async verifyBeatAdded(title, frequency) {
    const beatTitle = String(title).trim();

    await this.openBeatList();

    // Newest beats are listed first
    const row = this.beatRow(beatTitle).first();
    await expect(
      row,
      `Beat "${beatTitle}" should be listed after creation`
    ).toBeVisible({ timeout: 30000 });

    if (frequency) {
      await expect(row.getByRole('cell', { name: String(frequency).trim(), exact: true })).toBeVisible();
    }

    console.log(`Beat added and listed: ${beatTitle}`);
  }

  async addBeat(data) {
    await this.clickAddBeat();
    await this.selectProject(data.ProjectName);
    await this.enterBeatTitle(data.BeatTitle);
    await this.selectTemplate(data.Template);
    await this.selectFrequency(data.Frequency);
    await this.selectStartDate(data.StartDate);
    await this.selectEndDate(data.EndDate);
    await this.setSlotCount(data.SlotCount);
    await this.configureSlots(data.SlotTimes, data.SlotPeople);
    await this.createBeat();
    await this.verifyBeatAdded(data.BeatTitle, data.Frequency);
  }
}

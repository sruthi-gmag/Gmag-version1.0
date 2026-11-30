import { expect } from '@playwright/test';

// Completes overdue beats from the Beat Management dashboard and verifies that the
// abnormalities / status counters on the dashboard follow the answers given.
export class OverdueBeatPage {
  constructor(page) {
    this.page = page;

    // Navigation
    this.propertyMenu = page.getByRole('navigation').getByText('Property', { exact: true });
    this.propertySearch = page.getByRole('textbox', { name: 'Search…', exact: true });
    this.beatMenu = page.getByRole('navigation').getByText('Beat Management', { exact: true });

    // Dashboard
    this.filterByStatusButton = page.getByRole('button', { name: 'Filter by status' });
    this.overdueCheckbox = page.getByRole('checkbox', { name: 'Overdue' });
    this.overlayBackdrop = page.locator('.cdk-overlay-backdrop').first();
    this.openAbnormalitiesButton = page.getByRole('button', { name: /Open abnormalities/i });

    // Beat rows always show a time such as "10:00 AM"; the header row does not.
    this.beatRows = page.getByRole('row').filter({ hasText: /\d{1,2}:\d{2}\s*(AM|PM)/i });

    // Beat execution form
    this.categoryHeadings = page.getByRole('heading', { name: /\(\d+\/\d+\)/ });
    this.optionsList = page.getByRole('listbox', { name: 'Options List' });
    this.completeButton = page.getByRole('button', { name: 'Complete', exact: true });
    this.confirmCompleteButton = page.getByRole('button', { name: 'Confirm Complete' });
    this.backToListButton = page.getByRole('button', { description: 'Back to list', exact: true });
    // The label and its number are separate elements, so match the deepest element that
    // holds both ("last" = the innermost match, descendants follow their ancestors).
    this.abnormalitiesDetectedText = page
      .locator('div, span, p')
      .filter({ hasText: /Abnormalities Detected\s*\d+/i })
      .last();
    this.abnormalitiesFoundText = page
      .locator('div, span, p')
      .filter({ hasText: /Abnormalities\s*\d+\s*found/i })
      .last();
  }

  // ---------------- NAVIGATION ----------------

  async openPropertyModule() {
    await expect(this.propertyMenu).toBeVisible({ timeout: 30000 });
    await this.propertyMenu.click();
    await expect(this.propertySearch).toBeVisible({ timeout: 15000 });
  }

  async searchAndOpenProperty(propertyName) {
    const name = String(propertyName ?? '').trim();
    if (!name) throw new Error('PropertyName is missing in OverdueBeat sheet.');

    await this.propertySearch.fill(name);
    const heading = this.page.getByRole('heading', { name, exact: true });
    await expect(heading).toBeVisible({ timeout: 15000 });
    await heading.click();
    console.log(`Property opened: ${name}`);
  }

  async openBeatManagement() {
    await expect(this.beatMenu).toBeVisible({ timeout: 15000 });
    await this.beatMenu.click();
    await this.ensureOnDashboard();
  }

  // The beat dashboard is where the status filter, counters and rows live.
  async ensureOnDashboard() {
    if (!/\/beat-management\/dashboard/.test(this.page.url())) {
      await this.page.goto('/beat-management/dashboard');
    }
    await expect(this.filterByStatusButton).toBeVisible({ timeout: 30000 });
  }

  // ---------------- OVERDUE LIST ----------------

  // Idempotent: re-applies the filter only when "Overdue" is not already ticked.
  async filterByOverdue() {
    await this.ensureOnDashboard();
    await this.filterByStatusButton.click();
    await expect(this.overdueCheckbox).toBeVisible({ timeout: 10000 });
    if (!(await this.overdueCheckbox.isChecked())) {
      await this.overdueCheckbox.check();
    }

    if (await this.overlayBackdrop.isVisible()) {
      await this.overlayBackdrop.click();
    } else {
      await this.page.keyboard.press('Escape');
    }
    await expect(this.overdueCheckbox).toBeHidden({ timeout: 10000 });
  }

  // Row count once the list stops changing (the table loads asynchronously).
  async countOverdueRows() {
    let previous = -1;
    for (let i = 0; i < 8; i++) {
      await this.page.waitForTimeout(1000);
      const current = await this.beatRows.count();
      if (current === previous) return current;
      previous = current;
    }
    return previous;
  }

  async getOverdueCount() {
    await this.filterByOverdue();
    return this.countOverdueRows();
  }

  // Title of a beat row. The row text is "<date> <time> <title> ...", split by cell.
  async getRowBeatTitle(row) {
    const parts = (await row.innerText())
      .split(/[\t\n]+/)
      .map((p) => p.trim())
      .filter(Boolean);
    const timeIndex = parts.findIndex((p) => /\d{1,2}:\d{2}\s*(AM|PM)$/i.test(p));
    return timeIndex >= 0 && parts[timeIndex + 1] ? parts[timeIndex + 1] : parts.join(' ');
  }

  async firstOverdueTitle() {
    const row = this.beatRows.first();
    await expect(row).toBeVisible({ timeout: 15000 });
    return this.getRowBeatTitle(row);
  }

  // Opens the first overdue beat and returns its title.
  async openFirstOverdue() {
    const row = this.beatRows.first();
    await expect(row).toBeVisible({ timeout: 15000 });
    const title = await this.getRowBeatTitle(row);
    await row.click();
    await expect(this.completeButton).toBeVisible({ timeout: 30000 });
    console.log(`Opened overdue beat: ${title}`);
    return title;
  }

  // ---------------- ANSWERING ----------------

  // "2|1|3" -> per radio group in order of appearance; the last value repeats.
  // Values: a 1-based position, "first" or "last".
  pickIndex(choices, groupNumber, optionCount) {
    const list = String(choices ?? '').split('|').map((c) => c.trim()).filter(Boolean);
    const raw = (list[groupNumber] ?? list[list.length - 1] ?? 'first').toLowerCase();

    if (raw === 'last') return optionCount - 1;
    if (raw === 'first') return 0;

    const position = Number(raw);
    if (!Number.isInteger(position) || position < 1) {
      throw new Error(`RadioChoice must be first, last or a 1-based number, received: "${raw}"`);
    }
    return Math.min(position, optionCount) - 1;
  }

  async categoryIds() {
    return this.page
      .locator('[id^="cat-"]')
      .evaluateAll((els) => els.map((e) => e.id).filter((id) => /^cat-\d+$/.test(id)));
  }

  // Categories are collapsible: open one only if nothing in it is visible yet.
  async expandCategory(id, position) {
    const category = this.page.locator(`#${id}`);
    const controls = category.locator('input:visible, textarea:visible, [role="combobox"]:visible');
    if ((await controls.count()) === 0) {
      await this.categoryHeadings.nth(position).click();
      await expect(controls.first()).toBeVisible({ timeout: 10000 });
    }
  }

  async answerRadios(category, id, data, state) {
    const names = await category
      .locator('input[type="radio"]')
      .evaluateAll((els) => [...new Set(els.map((e) => e.name || e.id))]);

    for (const name of names) {
      const key = `${id}:radio:${name}`;
      if (state.answered.has(key)) continue;

      const group = category.locator(`input[type="radio"][name="${name}"]`);
      const total = await group.count();
      if (total === 0) continue;

      const radio = group.nth(this.pickIndex(data.RadioChoice, state.radioGroups++, total));

      // The native input is visually hidden. Ticking it directly works on some forms; on
      // others the click must land on the visible mat-radio-button around it.
      try {
        await radio.check({ force: true, timeout: 3000 });
      } catch {
        await radio.locator('xpath=ancestor::mat-radio-button').click();
      }
      await expect(radio, 'Radio option should be selected').toBeChecked();
      state.answered.add(key);
    }
  }

  async answerDropdowns(category, id, data, state) {
    const boxes = category.getByRole('combobox');
    const total = await boxes.count();

    for (let i = 0; i < total; i++) {
      const key = `${id}:combo:${i}`;
      if (state.answered.has(key)) continue;

      await boxes.nth(i).click();
      const wanted = String(data.DropdownOption ?? '').trim();
      const option = wanted
        ? this.optionsList.getByText(wanted, { exact: true }).first()
        : this.page.getByRole('option').first();
      await expect(option).toBeVisible({ timeout: 10000 });
      await option.click();
      state.answered.add(key);
    }
  }

  async fillTextboxes(category, id, placeholder, value, state) {
    const text = String(value ?? '').trim();
    if (!text) return;

    const boxes = category.getByRole('textbox', { name: placeholder });
    const total = await boxes.count();

    for (let i = 0; i < total; i++) {
      const key = `${id}:${placeholder}:${i}`;
      if (state.answered.has(key)) continue;

      await boxes.nth(i).fill(text);
      state.answered.add(key);
    }
  }

  // Answers every visible question. Some questions only appear after an earlier answer,
  // so run a few passes until nothing new is answered.
  async answerBeat(data) {
    const state = { answered: new Set(), radioGroups: 0 };

    for (let pass = 0; pass < 3; pass++) {
      const before = state.answered.size;
      const ids = await this.categoryIds();
      expect(ids.length, 'Beat form should have at least one category').toBeGreaterThan(0);

      for (const [position, id] of ids.entries()) {
        await this.expandCategory(id, position);
        const category = this.page.locator(`#${id}`);

        await this.answerRadios(category, id, data, state);
        await this.answerDropdowns(category, id, data, state);
        await this.fillTextboxes(category, id, 'Enter location or use current', data.LocationText, state);
        await this.fillTextboxes(category, id, 'Type here...', data.TextAnswer, state);
      }

      if (state.answered.size === before) break;
    }

    console.log(`Answered ${state.answered.size} questions`);
  }

  // ---------------- COMPLETE & VERIFY ----------------

  async readNumber(locator, pattern) {
    const text = (await locator.first().innerText()).replace(/\s+/g, ' ');
    const match = text.match(pattern);
    return match ? Number(match[1]) : 0;
  }

  // Complete -> "Abnormalities Detected N" -> Confirm Complete -> "Abnormalities N found".
  // Returns { detected, found }.
  async completeBeat() {
    await this.completeButton.click();

    let detected = 0;
    await expect(this.confirmCompleteButton).toBeVisible({ timeout: 15000 });
    // The summary renders a moment after the dialog opens; no text means no abnormalities.
    const detectedShown = await this.abnormalitiesDetectedText
      .first()
      .waitFor({ state: 'visible', timeout: 5000 })
      .then(() => true)
      .catch(() => false);
    if (detectedShown) {
      detected = await this.readNumber(this.abnormalitiesDetectedText, /Detected\s*(\d+)/i);
    }
    console.log(`Abnormalities detected before confirm: ${detected}`);
    await this.confirmCompleteButton.click();

    await expect(this.backToListButton).toBeVisible({ timeout: 30000 });
    let found = 0;
    const foundShown = await this.abnormalitiesFoundText
      .first()
      .waitFor({ state: 'visible', timeout: 5000 })
      .then(() => true)
      .catch(() => false);
    if (foundShown) {
      found = await this.readNumber(this.abnormalitiesFoundText, /Abnormalities\s*(\d+)\s*found/i);
    }
    console.log(`Abnormalities found after completion: ${found}`);

    return { detected, found };
  }

  async backToList() {
    await this.backToListButton.click();
    await this.ensureOnDashboard();
  }

  // ---------------- DASHBOARD CARDS ----------------

  async cardText(namePattern) {
    const card = this.page.getByRole('button', { name: namePattern }).first();
    await expect(card, `Dashboard card ${namePattern} should be visible`).toBeVisible({ timeout: 15000 });
    return (await card.innerText()).replace(/\s+/g, ' ').trim();
  }

  // Reads the four analytics cards:
  //   "Compliance · Today 31% 4 of 13 due instances completed"
  //   "Overdue & missed 9 Across 7 beats"
  //   "Open abnormalities 4 Critical answers to act on"
  //   "Completed · Today 4/ 19 Across 4 beats"
  async getDashboardStats() {
    await this.ensureOnDashboard();

    const compliance = await this.cardText(/^Compliance/i);
    const overdue = await this.cardText(/^Overdue & missed/i);
    const abnormalities = await this.cardText(/^Open abnormalities/i);
    const completed = await this.cardText(/^Completed/i);

    const num = (text, pattern, what) => {
      const match = text.match(pattern);
      if (!match) throw new Error(`Could not read ${what} from card text: "${text}"`);
      return Number(match[1]);
    };

    return {
      compliancePercent: num(compliance, /(\d+)\s*%/, 'compliance %'),
      complianceDone: num(compliance, /(\d+)\s+of\s+\d+/i, 'compliance completed'),
      complianceDue: num(compliance, /\d+\s+of\s+(\d+)/i, 'compliance due'),
      overdue: num(overdue, /Overdue & missed\s*(\d+)/i, 'overdue'),
      // With nothing overdue the card reads "Nothing overdue" instead of "Across N beats"
      overdueBeats: /Nothing overdue/i.test(overdue)
        ? 0
        : num(overdue, /Across\s*(\d+)\s*beats?/i, 'overdue beats'),
      abnormalities: num(abnormalities, /Open abnormalities\s*(\d+)/i, 'open abnormalities'),
      completed: num(completed, /Completed.*?(\d+)\s*\/\s*\d+/i, 'completed'),
      completedTotal: num(completed, /Completed.*?\d+\s*\/\s*(\d+)/i, 'completed total'),
    };
  }

  // ---------------- OPEN ABNORMALITIES PANEL ----------------

  // Entries read "Beat 2 @ 10:00 AM" under the "Open abnormalities N open" panel.
  async countAbnormalityEntries(beatTitle) {
    await this.ensureOnDashboard();
    await this.page.waitForTimeout(1500);
    return this.page
      .getByText(new RegExp('^\\s*' + this.escapeRegExp(beatTitle) + '\\s*@\\s'))
      .count();
  }

  escapeRegExp(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
}

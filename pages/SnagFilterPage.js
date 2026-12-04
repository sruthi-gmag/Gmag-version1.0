import { expect } from '@playwright/test';
import { SnagPage } from './SnagPage.js';

// Filter fields of the snag list, as named in the SnagFilter sheet and on screen
export const SNAG_FILTERS = ['Category', 'Trade', 'Severity', 'Status'];

// A failed soft check is reported but lets the test carry on
const softly = expect.configure({ soft: true });

export class SnagFilterPage extends SnagPage {
  constructor(page) {
    super(page);

    this.clearSearchButton = this.list.getByTitle('Clear search');
    this.filtersButton = this.list.locator('.sl-fbtn');
    this.filterPanel = this.list.getByRole('dialog', { name: 'Filters' });
    this.filterCount = this.list.locator('.sl-fcount');
    this.filterChips = this.list.locator('.sl-chip-txt');
    this.clearAllButton = this.filterPanel.getByRole('button', { name: 'Clear all' });
    this.doneButton = this.filterPanel.getByRole('button', { name: 'Done' });
    this.listLoading = this.list.locator('app-list-skeleton');
    this.nextPageButton = this.list.getByRole('button', { name: 'Next page' });
    this.firstPageButton = this.list.getByRole('button', { name: 'First page' });
  }

  // ---------------- READING THE LIST ----------------

  async waitForList() {
    await expect(this.listLoading).toHaveCount(0, { timeout: 60000 });
    await expect(this.listRows.first().or(this.emptyList)).toBeVisible({ timeout: 60000 });
  }

  // Call after typing a search or choosing a filter
  async waitForNewResults() {
    // The list starts searching a moment after typing stops, with nothing on screen to wait for
    await this.page.waitForTimeout(1000);
    await this.waitForList();
  }

  // Snag numbers from every page of the list, then back to the first page
  async allListedIds() {
    await this.waitForList();
    const ids = await this.listedIds();
    let pages = 1;

    while (ids.length && (await this.nextPageButton.isEnabled())) {
      const firstId = ids.at(-1);
      await this.nextPageButton.click();
      await expect.poll(() => this.listedIds(), { timeout: 30000 }).not.toContain(firstId);
      await this.waitForList();
      ids.push(...(await this.listedIds()));
      pages += 1;
    }

    if (pages > 1) {
      await this.firstPageButton.click();
      await this.waitForList();
    }
    return ids;
  }

  // ---------------- WHAT EVERY SNAG CONTAINS ----------------

  // Opens each snag once and notes its details. The expected results are worked out
  // from this, so they stay correct when snags are added or changed.
  async readAllSnags() {
    await this.resetSearchAndFilters();
    const ids = await this.allListedIds();
    if (ids.length === 0) throw new Error('There are no snags to search or filter.');

    const snags = [];
    for (const id of ids) {
      // The search keeps this working when the snag is not on the first page
      if (!(await this.row(id).isVisible())) {
        await this.listSearch.fill(id);
        await expect(this.row(id)).toBeVisible({ timeout: 30000 });
      }
      await this.openSnag(id);
      await expect(this.detail.locator('.sd-kv')).toBeVisible({ timeout: 30000 });
      snags.push({ id, ...(await this.readSnagDetail()) });
      await this.closeSnag();
      await this.waitForList();
    }

    await this.resetSearchAndFilters();
    console.log(`Read ${snags.length} snags: ${JSON.stringify(snags)}`);
    return snags;
  }

  async readSnagDetail() {
    return this.detail.evaluate((root) => {
      // Text of an element without the names of its icons
      const text = (element) => {
        if (!element) return '';
        const copy = element.cloneNode(true);
        copy.querySelectorAll('mat-icon').forEach((icon) => icon.remove());
        return copy.textContent.trim();
      };
      const details = Object.fromEntries(
        [...root.querySelectorAll('.sd-kv > div')].map((item) => [
          text(item.querySelector('dt')),
          text(item.querySelector('dd')),
        ])
      );
      const assignedTo = [...root.querySelectorAll('.sd-kpi')].find(
        (card) => text(card.querySelector('.sd-kpi-label')) === 'Assigned to'
      );
      const chips = [...root.querySelectorAll('.sd-meta .sd-chip')];
      // The category is the only other header label without an icon
      const category = chips.find(
        (chip) => !chip.matches('.status, .sev') && !chip.querySelector('mat-icon')
      );
      const project = chips.find(
        (chip) => chip.querySelector('mat-icon')?.textContent.trim() === 'apartment'
      );

      return {
        title: text(root.querySelector('#snagDetailTitle span:not(.sd-id)')).replace(/^·\s*/, ''),
        status: text(root.querySelector('.sd-chip.status')),
        severity: text(root.querySelector('.sd-chip.sev')),
        category: text(category),
        project: text(project),
        description: text(root.querySelector('.sd-text')),
        trade: details['Trade'] ?? '',
        location: details['Location'] ?? '',
        building: details['Building / Block'] ?? '',
        reportedBy: details['Reported by'] ?? '',
        assignedTo: text(assignedTo?.querySelector('.sd-kpi-value')),
        assigneeEmail: details['Assignee email'] ?? '',
      };
    });
  }

  // ---------------- WHAT SHOULD BE SHOWN ----------------

  // One row of the SnagFilter sheet
  scenario(row) {
    const clean = (value) => String(value ?? '').trim();
    const filters = Object.fromEntries(
      SNAG_FILTERS.map((name) => [name, clean(row[name])]).filter(([, value]) => value)
    );
    const search = clean(row.Search);
    if (!search && Object.keys(filters).length === 0) {
      throw new Error('A SnagFilter row needs a Search value or at least one filter.');
    }

    const parts = Object.entries(filters).map(([name, value]) => `${name} "${value}"`);
    if (search) parts.unshift(`Search "${search}"`);
    return { search, filters, name: parts.join(' + ') };
  }

  // The search box covers the snag's ID, title, location, building and people, but NOT
  // its description. Each typed word must start a word in one of them.
  matchesSearch(snag, search) {
    const values = Object.entries(snag)
      .filter(([key]) => key !== 'description')
      .map(([, value]) => String(value).toLowerCase());
    const starts = values.flatMap((value) => [
      value,
      ...value.split(/\s+/),
      ...value.split(/[^a-z0-9]+/),
    ]);

    return search
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean)
      .every((word) => starts.some((start) => start.startsWith(word)));
  }

  expectedIds(snags, { search, filters }) {
    return snags
      .filter((snag) =>
        Object.entries(filters).every(([name, value]) => snag[name.toLowerCase()] === value)
      )
      .filter((snag) => !search || this.matchesSearch(snag, search))
      .map((snag) => snag.id);
  }

  // ---------------- SEARCH AND FILTERS ----------------

  async searchFor(text) {
    await this.listSearch.fill(text);
    await this.waitForNewResults();
  }

  async openFilters() {
    if (!(await this.filterPanel.isVisible())) await this.filtersButton.click();
    await expect(this.filterPanel).toBeVisible();
  }

  async closeFilters() {
    if (await this.filterPanel.isVisible()) await this.doneButton.click();
    await expect(this.filterPanel).toBeHidden();
  }

  filterSelect(name) {
    return this.filterPanel.locator('.sl-ffield').filter({ hasText: name }).locator('select');
  }

  async chooseFilters(filters) {
    if (Object.keys(filters).length === 0) return;

    await this.openFilters();
    for (const [name, value] of Object.entries(filters)) {
      await this.filterSelect(name).selectOption({ label: value });
    }
    await this.closeFilters();
    await this.waitForNewResults();
  }

  // Empties the search box and presses "Clear all"
  async resetSearchAndFilters() {
    await this.waitForList();
    let changed = false;

    if (await this.listSearch.inputValue()) {
      await this.clearSearchButton.click();
      changed = true;
    }
    if (await this.filterCount.isVisible()) {
      await this.openFilters();
      await this.clearAllButton.click();
      await expect(this.clearAllButton).toBeDisabled();
      await this.closeFilters();
      changed = true;
    }
    if (changed) await this.waitForNewResults();

    await expect(this.listSearch).toHaveValue('');
    await expect(this.filterChips).toHaveCount(0);
  }

  // ---------------- VERIFY ----------------

  // The list, and the number above it, must match the expected snags
  async verifyResults(expected, name) {
    const sorted = (ids) => [...ids].sort();

    await softly
      .poll(async () => sorted(await this.allListedIds()), {
        message: `${name}: snags shown`,
        timeout: 30000,
      })
      .toEqual(sorted(expected));

    if (expected.length === 0) {
      await softly(this.emptyList, `${name}: "No matching snags found" message`).toBeVisible();
    } else {
      await softly(this.listCountPill, `${name}: number above the list`).toHaveText(
        String(expected.length)
      );
    }

    const shown = await this.allListedIds();
    console.log(
      `${name}: shows ${shown.length} [${sorted(shown).join(', ')}], ` +
        `expected ${expected.length} [${sorted(expected).join(', ')}]`
    );
  }

  // The chosen filters appear as labels with a count, and stay selected in the panel
  async verifyChosenFilters(filters, name) {
    const values = Object.values(filters);

    await softly
      .poll(async () => (await this.filterChips.allInnerTexts()).map((t) => t.trim()).sort(), {
        message: `${name}: filter labels`,
      })
      .toEqual([...values].sort());

    if (values.length === 0) {
      await softly(this.filterCount, `${name}: filter count`).toHaveCount(0);
      return;
    }
    await softly(this.filterCount, `${name}: filter count`).toHaveText(String(values.length));

    await this.openFilters();
    for (const [field, value] of Object.entries(filters)) {
      await softly(
        this.filterSelect(field).locator('option:checked'),
        `${name}: ${field} stays selected`
      ).toHaveText(value);
    }
    await this.closeFilters();
  }

  async applyScenario(scenario) {
    await this.resetSearchAndFilters();
    if (scenario.search) await this.searchFor(scenario.search);
    await this.chooseFilters(scenario.filters);
  }

  // Removing one filter label must keep the others applied
  async verifyRemovingEachFilter(snags, scenario) {
    for (const [field, value] of Object.entries(scenario.filters)) {
      await this.applyScenario(scenario);

      const remaining = { ...scenario.filters };
      delete remaining[field];
      const name = `${scenario.name}, after removing "${value}"`;

      await this.list.getByRole('button', { name: `Remove filter ${value}` }).click();
      await this.waitForNewResults();

      await this.verifyChosenFilters(remaining, name);
      await this.verifyResults(
        this.expectedIds(snags, { search: scenario.search, filters: remaining }),
        name
      );
    }
  }

  // Search and filters must still be there after opening a snag and coming back
  async verifyKeptAfterOpeningSnag(snags, scenario) {
    await this.applyScenario(scenario);
    const expected = this.expectedIds(snags, scenario);
    const name = `${scenario.name}, after opening a snag and going back`;

    await this.openSnag(expected[0]);
    await this.closeSnag();
    await this.waitForNewResults();

    await softly(this.listSearch, `${name}: search text`).toHaveValue(scenario.search);
    await this.verifyChosenFilters(scenario.filters, name);
    await this.verifyResults(expected, name);
  }
}


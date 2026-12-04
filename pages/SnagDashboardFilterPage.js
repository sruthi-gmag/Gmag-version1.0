import { expect } from '@playwright/test';
import { SNAG_SEVERITIES, SNAG_STATUS_SCORES } from './SnagPage.js';
import { SnagFilterPage } from './SnagFilterPage.js';

// A failed soft check is reported but lets the test carry on
const softly = expect.configure({ soft: true });

// The dashboard cards, and which snags each one counts
const CARDS = {
  'Total Snags': () => true,
  'Closed & Verified': (snag) => ['Closed', 'Verified'].includes(snag.status),
  'Open / In Progress': (snag) => ['Open', 'In Progress'].includes(snag.status),
  'Critical Severity': (snag) => snag.severity === 'Critical',
  'Compliance Rate': () => true,
};

// Filters on the Snag dashboard. Reading the snags comes from SnagFilterPage.
export class SnagDashboardFilterPage extends SnagFilterPage {
  constructor(page) {
    super(page);

    this.dashboardFiltersButton = this.dashboard.locator('.sq-fbtn');
    this.dashboardFilterPanel = this.dashboard.getByRole('dialog', { name: 'Filters' });
    this.dashboardFilterCount = this.dashboard.locator('.sq-fcount');
    this.dashboardChips = this.dashboard.locator('.sq-chip-txt');
    this.dashboardEmpty = this.dashboard.getByText('No snags match these filters.');
    this.emptyClearButton = this.dashboard.getByRole('button', { name: 'Clear filters' });
  }

  // ---------------- FILTERS ----------------

  // Call after changing a filter
  async waitForDashboardResults() {
    // Counting starts a moment after a filter changes, with nothing on screen to wait for
    await this.page.waitForTimeout(700);
    await expect(this.dashboard.locator('.sq-loading')).toHaveCount(0, { timeout: 60000 });
    await expect(
      this.dashboard.locator('.sq-kpi-value').first().or(this.dashboardEmpty)
    ).toBeVisible({ timeout: 60000 });
  }

  async openDashboardFilters() {
    if (!(await this.dashboardFilterPanel.isVisible())) await this.dashboardFiltersButton.click();
    await expect(this.dashboardFilterPanel).toBeVisible();
  }

  async closeDashboardFilters() {
    if (await this.dashboardFilterPanel.isVisible()) {
      await this.dashboardFilterPanel.getByRole('button', { name: 'Done' }).click();
    }
    await expect(this.dashboardFilterPanel).toBeHidden();
  }

  dashboardSelect(name) {
    return this.dashboardFilterPanel
      .locator('.sq-ffield')
      .filter({ hasText: name })
      .locator('select');
  }

  async resetDashboardFilters() {
    await this.waitForDashboardResults();
    if (await this.dashboardFilterCount.isVisible()) {
      await this.openDashboardFilters();
      const clearAll = this.dashboardFilterPanel.getByRole('button', { name: 'Clear all' });
      await clearAll.click();
      await expect(clearAll).toBeDisabled();
      await this.closeDashboardFilters();
      await this.waitForDashboardResults();
    }
    await expect(this.dashboardChips).toHaveCount(0);
  }

  async applyDashboardFilters(filters) {
    await this.resetDashboardFilters();
    await this.openDashboardFilters();
    for (const [name, value] of Object.entries(filters)) {
      await this.dashboardSelect(name).selectOption({ label: value });
    }
    await this.closeDashboardFilters();
    await this.waitForDashboardResults();
  }

  async verifyDashboardLabels(filters, name) {
    const values = Object.values(filters);

    await softly
      .poll(async () => (await this.dashboardChips.allInnerTexts()).map((t) => t.trim()).sort(), {
        message: `${name}: filter labels`,
      })
      .toEqual([...values].sort());

    if (values.length === 0) {
      await softly(this.dashboardFilterCount, `${name}: filter count`).toHaveCount(0);
      return;
    }
    await softly(this.dashboardFilterCount, `${name}: filter count`).toHaveText(
      String(values.length)
    );

    await this.openDashboardFilters();
    for (const [field, value] of Object.entries(filters)) {
      await softly(
        this.dashboardSelect(field).locator('option:checked'),
        `${name}: ${field} stays selected`
      ).toHaveText(value);
    }
    await this.closeDashboardFilters();
  }

  // ---------------- WHAT THE DASHBOARD SHOULD SHOW ----------------

  expectedDashboard(snags, filters) {
    const matching = snags.filter((snag) =>
      this.expectedIds([snag], { search: '', filters }).length
    );
    const count = (list, test) => list.filter(test).length;

    // The By Category chart is not narrowed by the Category filter itself, so that
    // other categories can still be compared. All other filters apply to it.
    const otherFilters = { ...filters };
    delete otherFilters.Category;
    const category = {};
    for (const snag of snags) {
      if (!snag.category) continue;
      if (!this.expectedIds([snag], { search: '', filters: otherFilters }).length) continue;
      category[snag.category] = (category[snag.category] ?? 0) + 1;
    }

    const score = matching.reduce((sum, snag) => sum + SNAG_STATUS_SCORES[snag.status], 0);

    return {
      matching,
      total: matching.length,
      closedVerified: count(matching, CARDS['Closed & Verified']),
      openInProgress: count(matching, CARDS['Open / In Progress']),
      critical: count(matching, CARDS['Critical Severity']),
      complianceRate: matching.length ? score / matching.length : 0,
      severity: Object.fromEntries(
        SNAG_SEVERITIES.map((name) => [name, count(matching, (s) => s.severity === name)])
      ),
      status: Object.fromEntries(
        Object.keys(SNAG_STATUS_SCORES).map((name) => [
          name,
          count(matching, (s) => s.status === name),
        ])
      ),
      category,
    };
  }

  // ---------------- VERIFY ----------------

  async verifyDashboardValues(snags, filters, name) {
    const expected = this.expectedDashboard(snags, filters);

    if (expected.total === 0) {
      await softly(this.dashboardEmpty, `${name}: "No snags match these filters"`).toBeVisible();
      await softly(this.dashboard.locator('.sq-kpi-value'), `${name}: no cards`).toHaveCount(0);
      console.log(`${name}: no snags expected`);
      return expected;
    }

    await softly
      .poll(() => this.dashboard.locator('.sq-kpi-value').first().innerText(), {
        message: `${name}: Total Snags`,
        timeout: 30000,
      })
      .toBe(String(expected.total));

    const shown = await this.readDashboard();
    console.log(`${name}: dashboard shows ${JSON.stringify(shown)}`);

    softly(shown.total, `${name}: Total Snags`).toBe(expected.total);
    softly(shown.closedVerified, `${name}: Closed & Verified card`).toBe(expected.closedVerified);
    softly(shown.openInProgress, `${name}: Open / In Progress card`).toBe(expected.openInProgress);
    softly(shown.critical, `${name}: Critical Severity card`).toBe(expected.critical);
    softly(
      Math.abs(shown.complianceRate - expected.complianceRate),
      `${name}: Compliance Rate should be about ${expected.complianceRate.toFixed(2)}%, ` +
        `dashboard shows ${shown.complianceRate}%`
    ).toBeLessThanOrEqual(0.051);
    softly(shown.severity, `${name}: Breakdown by Severity`).toEqual(expected.severity);
    softly(shown.status, `${name}: Breakdown by Status`).toEqual(expected.status);
    softly(shown.category, `${name}: By Category`).toEqual(expected.category);
    softly(shown.severityChartNote, `${name}: total on the severity chart`).toContain(
      `${expected.total} total`
    );

    return expected;
  }

  // The list opened from each card must contain the snags the card counts
  async verifyCardLists(snags, filters, name) {
    const { matching } = this.expectedDashboard(snags, filters);

    for (const [card, counts] of Object.entries(CARDS)) {
      // Going back from a list clears the dashboard filters, so choose them again
      await this.applyDashboardFilters(filters);
      const cardValue = (await this.tile(card).locator('.sq-kpi-value').innerText()).trim();

      await this.tile(card).click();

      // A card that is clicked but opens nothing is reported, and the other cards and
      // scenarios are still checked
      const opened = await this.listBackButton
        .waitFor({ state: 'visible', timeout: 15000 })
        .then(() => true, () => false);
      softly(opened, `${name}: the "${card}" card (shows ${cardValue}) should open its list`).toBe(true);
      if (!opened) continue;
      await this.waitForNewResults();

      const expected = matching.filter(counts).map((snag) => snag.id).sort();
      await softly
        .poll(async () => (await this.allListedIds()).sort(), {
          message: `${name}: list opened from the "${card}" card (card shows ${cardValue})`,
          timeout: 20000,
        })
        .toEqual(expected);

      const listed = await this.allListedIds();
      console.log(
        `${name}: "${card}" card shows ${cardValue}, its list shows ${listed.length}, ` +
          `expected ${expected.length}`
      );

      await this.listBackButton.click();
      await this.waitForDashboard();
    }
  }

  async verifyRemovingEachDashboardFilter(snags, filters, name) {
    for (const [field, value] of Object.entries(filters)) {
      await this.applyDashboardFilters(filters);

      const remaining = { ...filters };
      delete remaining[field];
      const label = `${name}, after removing "${value}"`;

      await this.dashboard.getByRole('button', { name: `Remove filter ${value}` }).click();
      await this.waitForDashboardResults();

      await this.verifyDashboardLabels(remaining, label);
      await this.verifyDashboardValues(snags, remaining, label);
    }
  }

  // The "Clear filters" button shown when nothing matches
  async verifyEmptyClearButton(snags, filters, name) {
    await this.applyDashboardFilters(filters);
    await this.emptyClearButton.click();
    await this.waitForDashboardResults();

    const label = `${name}, after "Clear filters"`;
    await this.verifyDashboardLabels({}, label);
    await this.verifyDashboardValues(snags, {}, label);
  }
}

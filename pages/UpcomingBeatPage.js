import { expect } from '@playwright/test';
import { OverdueBeatPage } from './OverdueBeatPage.js';

// Upcoming beats can only be answered inside a window before their scheduled time
// (30 minutes). This page reads the current time, sorts the upcoming beats into
// "answerable now" and "locked", and reuses the overdue page's answering/completion steps.
export class UpcomingBeatPage extends OverdueBeatPage {
  constructor(page) {
    super(page);
    this.nextPageButton = page.getByRole('button', { name: /Next page/i });
    this.previousPageButton = page.getByRole('button', { name: /Previous page/i });
  }

  // ---------------- UPCOMING LIST ----------------

  // Ticks only the given status in the "Filter by status" menu.
  async filterByStatus(label) {
    await this.ensureOnDashboard();
    await this.filterByStatusButton.click();

    const target = this.page.getByRole('checkbox', { name: label, exact: true });
    await expect(target).toBeVisible({ timeout: 10000 });

    // A previous filter (e.g. Overdue) would mix other beats into the list
    if (label !== 'Overdue' && (await this.overdueCheckbox.isChecked())) {
      await this.overdueCheckbox.uncheck();
    }
    if (!(await target.isChecked())) await target.check();

    if (await this.overlayBackdrop.isVisible()) {
      await this.overlayBackdrop.click();
    } else {
      await this.page.keyboard.press('Escape');
    }
    await expect(target).toBeHidden({ timeout: 10000 });
    await this.page.waitForTimeout(1000);
  }

  async filterByUpcoming() {
    await this.filterByStatus('Upcoming');
  }

  async goToFirstPage() {
    while (
      (await this.previousPageButton.count()) > 0 &&
      (await this.previousPageButton.first().isEnabled())
    ) {
      await this.previousPageButton.first().click();
      await this.page.waitForTimeout(400);
    }
  }

  async goToNextPage() {
    if ((await this.nextPageButton.count()) === 0) return false;
    if (!(await this.nextPageButton.first().isEnabled())) return false;
    await this.nextPageButton.first().click();
    await this.page.waitForTimeout(600);
    return true;
  }

  // Minutes from now (browser clock, which the app uses) until "Thu, 19 Nov 5:40 PM".
  async minutesUntil(dateTimeText) {
    return this.page.evaluate((text) => {
      const months = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
      const day = text.match(/(\d{1,2})\s+([A-Za-z]{3})/);
      const time = text.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
      if (!day || !time) return null;

      let hour = Number(time[1]) % 12;
      if (/pm/i.test(time[3])) hour += 12;

      const now = new Date();
      const when = new Date(now.getFullYear(), months[day[2].toLowerCase()], Number(day[1]), hour, Number(time[2]));
      return (when.getTime() - Date.now()) / 60000;
    }, dateTimeText);
  }

  async browserNow() {
    return this.page.evaluate(() => new Date().toLocaleString());
  }

  // { ref, title, dateTimeText, minutes } of one table row
  async readRow(row) {
    const parts = (await row.innerText())
      .split(/[\t\n]+/)
      .map((p) => p.trim())
      .filter(Boolean);
    const timeIndex = parts.findIndex((p) => /\d{1,2}:\d{2}\s*(AM|PM)$/i.test(p));
    const dateTimeText = parts.slice(0, timeIndex + 1).join(' ');

    // The instance reference (BT-0019-191126-1740-0004) is unique per row
    const label = (await row.getByRole('button', { name: /^Instance reference/ }).first().getAttribute('aria-label')) ?? '';
    const ref = (label.match(/Instance reference\s+(\S+?),/) ?? [])[1] ?? `${parts[timeIndex + 1]}|${dateTimeText}`;

    return {
      ref,
      title: parts[timeIndex + 1] ?? parts.join(' '),
      dateTimeText,
      minutes: await this.minutesUntil(dateTimeText),
    };
  }

  // Every upcoming beat on every page of the list.
  async collectUpcoming() {
    await this.filterByUpcoming();
    await this.goToFirstPage();

    const items = [];
    do {
      await this.page.waitForTimeout(500);
      const rows = this.beatRows;
      const total = await rows.count();
      for (let i = 0; i < total; i++) items.push(await this.readRow(rows.nth(i)));
    } while (await this.goToNextPage());

    await this.goToFirstPage();
    return items;
  }

  // Finds the row of an instance on whichever page it is and opens it.
  async openByRef(ref) {
    await this.filterByUpcoming();
    await this.goToFirstPage();

    do {
      await this.page.waitForTimeout(500);
      const row = this.beatRows.filter({
        has: this.page.getByRole('button', { name: new RegExp('Instance reference ' + this.escapeRegExp(ref)) }),
      });
      if ((await row.count()) > 0) {
        await row.first().getByRole('cell').first().click();
        await expect(this.backToListButton).toBeVisible({ timeout: 30000 });
        return;
      }
    } while (await this.goToNextPage());

    throw new Error(`Upcoming instance ${ref} was not found in the list`);
  }

  escapeRegExp(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  // ---------------- ANSWER WINDOW ----------------

  // Answerable now: scheduled in the future but within the window (minus a safety margin
  // so a beat does not slip out of the window while the test runs).
  splitByWindow(items, windowMinutes, marginMinutes) {
    const answerable = items.filter((i) => i.minutes !== null && i.minutes > 0 && i.minutes <= windowMinutes - marginMinutes);
    const locked = items.filter((i) => i.minutes !== null && i.minutes > windowMinutes + marginMinutes);
    return { answerable, locked };
  }

  // A beat outside the window opens read-only: there must be no usable Complete button.
  async verifyAnsweringLocked() {
    await expect(this.backToListButton).toBeVisible({ timeout: 30000 });
    await this.page.waitForTimeout(1000);

    if (await this.completeButton.isVisible()) {
      await expect(this.completeButton, 'Complete must not be usable before the answer window opens').toBeDisabled();
    }
    console.log('Locked beat verified: it cannot be completed yet');
  }
}

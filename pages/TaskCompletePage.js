import { expect } from '@playwright/test';
import { TaskPage } from './TaskPage.js';

// Statuses whose tasks get completed (everything except "Completed" itself)
export const INCOMPLETE_STATUSES = [
  'Not Started',
  'In Progress',
  'Waiting',
  'Blocked',
  'Verified',
];

// Opens every task of every incomplete status and clicks "Mark complete"
// (the radio_button_unchecked button in the task details dialog).
export class TaskCompletePage extends TaskPage {
  constructor(page) {
    super(page);

    // Task details dialog
    this.detailsDialog = page.locator('mat-dialog-container');
    this.markCompleteButton = this.detailsDialog.locator('button.td-complete');
    this.closeButton = this.detailsDialog.getByRole('button', { name: 'Close', exact: true });

    // The board loads 30 tasks at a time
    this.loadMoreButton = page.getByRole('button', { name: /^Load \d+ more/ });
  }

  taskCards(status) {
    return this.column(status).locator('.task-card');
  }

  // Count shown next to the column title, e.g. "Completed 6"
  async columnCount(status) {
    const text = await this.column(status).locator('.column-header-left').innerText();
    const match = text.replace(/\s+/g, ' ').match(/(\d+)\s*$/);
    return match ? Number(match[1]) : 0;
  }

  // Opens the first task of the column, marks it complete and closes the dialog.
  async completeFirstTask(status) {
    const before = await this.taskCards(status).count();
    const card = this.taskCards(status).first();
    const title = (await card.locator('.task-title').innerText()).trim();

    await card.locator('.task-title').click();
    await expect(this.detailsDialog).toBeVisible({ timeout: 15000 });
    await expect(this.markCompleteButton).toBeVisible({ timeout: 15000 });

    await this.markCompleteButton.click();

    // The button turns into "Completed" and the status field shows Completed
    await expect(this.markCompleteButton).toContainText('Completed', { timeout: 30000 });
    await expect(this.detailsDialog).toContainText(/Status\s*Completed/);

    await this.closeButton.click();
    await expect(this.detailsDialog).toBeHidden({ timeout: 15000 });

    await expect
      .poll(() => this.taskCards(status).count(), {
        message: `"${title}" should leave the "${status}" column`,
        timeout: 30000,
      })
      .toBeLessThan(before);

    console.log(`Completed "${title}" (was ${status})`);
  }

  // Completes every task of one status column. Returns how many were completed.
  async completeAllInStatus(status) {
    let completed = 0;

    for (;;) {
      if ((await this.taskCards(status).count()) > 0) {
        await this.completeFirstTask(status);
        completed++;
      } else if (await this.loadMoreButton.isVisible()) {
        // Tasks beyond the first 30 are loaded on demand
        await this.loadMoreButton.click();
        await this.page.waitForTimeout(1500);
        if ((await this.taskCards(status).count()) === 0) break;
      } else {
        break;
      }
    }

    await expect(
      this.taskCards(status),
      `No task should remain in "${status}"`
    ).toHaveCount(0);

    console.log(`"${status}": ${completed} task(s) completed`);
    return completed;
  }

  // Completes all incomplete statuses and verifies the Completed column grew.
  async completeAllTasks() {
    await expect(this.column('Completed')).toBeVisible({ timeout: 30000 });
    const completedBefore = await this.columnCount('Completed');

    let moved = 0;
    for (const status of INCOMPLETE_STATUSES) {
      moved += await this.completeAllInStatus(status);
    }

    for (const status of INCOMPLETE_STATUSES) {
      await expect(this.taskCards(status)).toHaveCount(0);
    }

    if (moved > 0) {
      await expect
        .poll(() => this.columnCount('Completed'), {
          message: 'Completed column count should increase',
          timeout: 30000,
        })
        .toBeGreaterThan(completedBefore);
    }

    console.log(`Completed ${moved} task(s); Completed column: ${completedBefore} -> ${await this.columnCount('Completed')}`);
    return moved;
  }
}

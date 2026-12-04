import { expect } from '@playwright/test';
import { SnagPage, SNAG_STATUS_SCORES } from './SnagPage.js';
import { DeclarationPage } from './DeclarationPage.js';

// A failed soft check is reported but lets the test carry on
const softly = expect.configure({ soft: true });

const ALL_STATUSES = Object.keys(SNAG_STATUS_SCORES);

// What each role may set on the Change status dialog
export const ASSIGNEE_STATUSES = ['Open', 'In Progress', 'Closed'];
export const PARTICIPANT_STATUSES = ['Verified', 'Rejected', 'Reopened'];
export const CREATOR_STATUSES = ALL_STATUSES;

export class SnagRolePage {
  constructor(page) {
    this.page = page;
    this.snag = new SnagPage(page);
    this.declaration = new DeclarationPage(page);
    this.statusDialog = this.snag.statusDialog;
    this.menuItems = page.getByRole('menuitem');
  }

  // ---------------- OPEN THE SNAG ----------------

  // A person signing in for the first time must accept the Terms of Service before anything else
  async acceptTermsIfShown() {
    const shown = await this.declaration.termsDialog
      .waitFor({ state: 'visible', timeout: 8000 })
      .then(() => true, () => false);
    if (!shown) return;

    await this.declaration.scrollTermsToEnd();
    await this.declaration.acceptTerms();
  }

  // A person who belongs to several businesses starts in one of them (not always the
  // one with the property), so move to the business named in the sheet.
  async switchToBusiness(name) {
    const title = this.page.getByRole('heading', { level: 1, name, exact: true });
    if (await title.isVisible()) return;

    await this.page.getByRole('button', { name: 'Switch business' }).click();
    const card = this.page.getByRole('heading', { name, exact: true }).last();
    await card.click();
    await expect(title).toBeVisible({ timeout: 60000 });
    console.log(`Business switched to: ${name}`);
  }

  async openSnagAs(row, snagId, businessName) {
    await this.acceptTermsIfShown();
    await this.switchToBusiness(businessName);
    await this.acceptTermsIfShown();
    await this.snag.openPropertyModule();
    await this.snag.searchAndOpenProperty(row.PropertyName);
    await this.snag.openSnagModule();
    await this.snag.listSearch.fill(snagId);
    await this.snag.openSnag(snagId);
  }

  // ---------------- STATUS CHOICES ----------------

  statusOption(status) {
    return this.statusDialog
      .locator('.ss-opt')
      .filter({ has: this.page.getByText(status, { exact: true }) });
  }

  async closeStatusDialog() {
    await this.page.keyboard.press('Escape');
    await expect(this.statusDialog).toBeHidden({ timeout: 15000 });
  }

  // Opens the Change status dialog and returns which statuses can be chosen.
  // A role that may not change the status has no usable Change status button,
  // so nothing can be chosen.
  async allowedStatuses(current) {
    const button = this.snag.changeStatusButton;
    await expect(this.snag.detail.locator('.sd-chip.status')).toHaveText(current, { timeout: 30000 });

    if (!(await button.isVisible()) || !(await button.isEnabled())) return [];

    await button.click();
    await expect(this.statusDialog.locator('.ss-label b')).toHaveText(current, { timeout: 15000 });

    const allowed = [];
    for (const status of ALL_STATUSES) {
      if (status !== current && (await this.statusOption(status).isEnabled())) allowed.push(status);
    }
    await this.closeStatusDialog();
    return allowed;
  }

  // The statuses a role must be able to choose from the current one. With only: true the
  // role must not be able to choose any other status (the app also blocks some moves for
  // everyone, such as going back to Open from Closed, so the others are not all listed).
  async verifyStatusChoices(role, current, mayChoose, { only = true } = {}) {
    const allowed = await this.allowedStatuses(current);
    const expected = mayChoose.filter((status) => status !== current);

    if (only) {
      softly(
        [...allowed].sort(),
        `${role}: statuses that can be chosen from "${current}"`
      ).toEqual([...expected].sort());
    } else {
      for (const status of expected) {
        softly(allowed, `${role}: "${status}" can be chosen from "${current}"`).toContain(status);
      }
    }
    console.log(
      `${role}: from "${current}" can choose [${allowed.join(', ')}], expected [${expected.join(', ')}]`
    );
  }

  // ---------------- EDIT AND DELETE ----------------

  // Which of Edit snag and Delete snag the role can use on the snag detail page
  async editDeleteAccess() {
    const more = this.snag.moreActionsButton;
    if (!(await more.isVisible()) || !(await more.isEnabled())) return { edit: false, delete: false };

    // This is called again and again while waiting for the page to settle, so it must
    // leave the page exactly as it found it: menu closed and no overlay left behind.
    const panel = this.page.locator('.mat-mdc-menu-panel');
    const overlay = this.page.locator('.cdk-overlay-backdrop-showing');
    if (!(await panel.isVisible())) await more.click();
    // A role without rights gets an empty menu, so wait for the menu itself, not its items
    await expect(panel).toBeVisible({ timeout: 10000 });

    const usable = async (name) => {
      const item = this.menuItems.filter({ hasText: name });
      return (await item.count()) > 0 && (await item.first().isEnabled());
    };
    const access = { edit: await usable(/Edit snag/), delete: await usable(/Delete snag/) };

    await this.page.keyboard.press('Escape');
    await expect(panel).toBeHidden({ timeout: 10000 });
    await expect(overlay).toHaveCount(0, { timeout: 10000 });
    return access;
  }

  async verifyEditDelete(role, mayUse) {
    if (mayUse) {
      const access = await this.editDeleteAccess();
      softly(access.edit, `${role}: can use Edit snag`).toBe(true);
      softly(access.delete, `${role}: can use Delete snag`).toBe(true);
      console.log(`${role}: Edit snag ${access.edit}, Delete snag ${access.delete}, expected true`);
      return;
    }

    // The menu is built while the page is still loading the person's rights, so give a
    // blocked role time to settle. Only an option that stays usable counts as a failure.
    const blocked = { edit: false, delete: false };
    await softly
      .poll(() => this.editDeleteAccess(), {
        message: `${role}: Edit snag and Delete snag must not be usable`,
        intervals: [1000],
        timeout: 10000,
      })
      .toEqual(blocked);
    console.log(`${role}: Edit snag / Delete snag now ${JSON.stringify(await this.editDeleteAccess())}, expected blocked`);
  }

  // The creator deletes the snag (also removes the test data) and it leaves the list
  async deleteSnag(snagId) {
    await this.snag.moreActionsButton.click();
    await this.menuItems.filter({ hasText: /Delete snag/ }).click();

    const confirm = this.page
      .locator('mat-dialog-container')
      .getByRole('button', { name: /^(Yes.*|Delete.*|Confirm.*|OK)$/i });
    await expect(confirm.first()).toBeVisible({ timeout: 15000 });
    await confirm.first().click();

    await expect(this.snag.addSnagButton).toBeVisible({ timeout: 60000 });
    await this.snag.listSearch.fill(snagId);
    await expect(this.snag.emptyList, `${snagId} should be gone from the list`).toBeVisible({
      timeout: 30000,
    });
    console.log(`${snagId} deleted by the creator`);
  }

  // The creator opens the Edit Snag form, then leaves it without saving
  async verifyEditFormOpens(snagId) {
    await this.snag.moreActionsButton.click();
    await this.menuItems.filter({ hasText: /Edit snag/ }).click();
    await expect(this.snag.descriptionInput).toBeVisible({ timeout: 15000 });
    await expect(this.snag.snagNumberChip).toHaveText(snagId);
    await this.page.keyboard.press('Escape');
    if (await this.snag.dialog.isVisible()) {
      await this.snag.dialog.getByRole('button', { name: /Cancel|Close/ }).first().click();
    }
    await expect(this.snag.dialog).toBeHidden({ timeout: 15000 });
  }
}

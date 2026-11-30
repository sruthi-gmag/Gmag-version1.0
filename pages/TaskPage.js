import { expect } from '@playwright/test';
import path from 'path';

// Kanban columns of the Task board. The column element id equals the status name.
export const TASK_STATUSES = [
  'Not Started',
  'In Progress',
  'Waiting',
  'Blocked',
  'Completed',
  'Verified',
];

export class TaskPage {
  constructor(page) {
    this.page = page;

    // Navigation
    this.propertyMenu = page.getByRole('navigation').getByText('Property', { exact: true });
    this.propertySearch = page.getByRole('textbox', { name: 'Search…', exact: true });
    this.taskMenu = page.getByRole('navigation').getByText('Task', { exact: true });

    // Task form (dialog)
    this.dialog = page.getByRole('dialog', { name: 'Add New Task' });
    this.titleInput = page.getByRole('textbox', { name: 'Enter task title' });
    this.locationInput = page.getByRole('textbox', { name: 'Enter location or area' });
    this.descriptionInput = page.getByPlaceholder('Enter task description...');
    this.dueDateInput = page.getByRole('textbox', { name: 'Select Due Date' });
    this.openCalendarButton = this.dialog.getByRole('button', { name: 'Open calendar' });
    this.fileInput = this.dialog.locator('input[type="file"]');
    this.saveButton = this.dialog.getByRole('button', { name: 'Save Task' });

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
    if (!name) throw new Error('PropertyName is missing in Task sheet.');

    await this.propertySearch.fill(name);
    const heading = this.page.getByRole('heading', { name, exact: true });
    await expect(heading).toBeVisible({ timeout: 15000 });
    await heading.click();
    console.log(`Property opened: ${name}`);
  }

  async openTaskModule() {
    await expect(this.taskMenu).toBeVisible({ timeout: 15000 });
    await this.taskMenu.click();
    await expect(this.column('Not Started')).toBeVisible({ timeout: 30000 });
  }

  // ---------------- KANBAN COLUMNS ----------------

  validateStatus(status) {
    const value = String(status ?? '').trim();
    if (!TASK_STATUSES.includes(value)) {
      throw new Error(
        `Status must be one of: ${TASK_STATUSES.join(', ')}. Received: "${status}"`
      );
    }
    return value;
  }

  column(status) {
    return this.page.locator(`.kanban-column[id="${this.validateStatus(status)}"]`);
  }

  // Card with this exact title inside a column
  taskCard(status, title) {
    return this.column(status)
      .locator('.task-card')
      .filter({
        has: this.page.locator('.task-title').filter({
          hasText: new RegExp('^\\s*' + this.escapeRegExp(String(title).trim()) + '\\s*$'),
        }),
      });
  }

  async cardCount(status, title) {
    return this.taskCard(status, title).count();
  }

  escapeRegExp(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  // ---------------- FORM HELPERS ----------------

  // The ng-select that follows a form label, e.g. "Priority"
  selectByLabel(label) {
    return this.dialog
      .locator(`xpath=.//label[normalize-space()="${label}"]/following::ng-select[1]`)
      .getByRole('combobox');
  }

  async pickOption(label, value) {
    const text = String(value ?? '').trim();
    if (!text) throw new Error(`${label} value is missing in Task sheet.`);

    // Option names can carry extra text ("aswathy (Business Admin)", "Taj project Phase"),
    // so match on the leading text.
    const option = this.page
      .getByRole('option', {
        name: new RegExp('^' + this.escapeRegExp(text) + '(\\s|$)', 'i'),
      })
      .first();

    // Lists such as Assign To load from the server and can still show "No items found"
    // when first opened, so close and reopen the dropdown until the option appears.
    for (let attempt = 1; attempt <= 5; attempt++) {
      await this.selectByLabel(label).click();
      const found = await option
        .waitFor({ state: 'visible', timeout: 4000 })
        .then(() => true)
        .catch(() => false);
      if (found) break;
      await this.page.keyboard.press('Escape');
      await this.page.waitForTimeout(1500);
    }

    await expect(option).toBeVisible({ timeout: 15000 });
    await option.click();
  }

  // "30/12/2026" (DD/MM/YYYY) or an Excel serial number
  parseDate(value) {
    if (typeof value === 'number') {
      return new Date(Date.UTC(1899, 11, 30) + value * 24 * 60 * 60 * 1000);
    }

    const match = String(value ?? '')
      .trim()
      .match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
    if (!match) {
      throw new Error(`DueDate must be DD/MM/YYYY, received: "${value}"`);
    }
    return new Date(Date.UTC(+match[3], +match[2] - 1, +match[1]));
  }

  // ---------------- TASK FORM ----------------

  // Opens the form from the "+" of the status column, so the task is created in that status.
  async clickAddTask(status) {
    const addButton = this.column(status).locator('.column-header').getByRole('button').first();
    await expect(addButton).toBeVisible({ timeout: 15000 });
    await addButton.click();
    await expect(this.titleInput).toBeVisible({ timeout: 15000 });
  }

  async enterTitle(title) {
    const value = String(title ?? '').trim();
    if (!value) throw new Error('Title is missing in Task sheet.');
    await this.titleInput.fill(value);
    await expect(this.titleInput).toHaveValue(value);
  }

  async selectCategory(category) {
    await this.pickOption('Category', category);
  }

  async enterLocation(location) {
    const value = String(location ?? '').trim();
    if (!value) return;
    await this.locationInput.fill(value);
  }

  async enterDescription(description) {
    const value = String(description ?? '').trim();
    if (!value) return;
    await this.descriptionInput.fill(value);
  }

  async selectProject(projectName) {
    if (String(projectName ?? '').trim() === '') return;
    await this.pickOption('Select Project', projectName);
  }

  async selectDueDate(value) {
    const date = this.parseDate(value);
    const label = `${date.getUTCDate()} ${date.toLocaleString('en-GB', {
      month: 'long',
      timeZone: 'UTC',
    })} ${date.getUTCFullYear()}`;

    await this.openCalendarButton.click();

    const dayButton = this.page.getByRole('button', { name: label, exact: true });
    const nextMonth = this.page.getByRole('button', { name: 'Next month' });
    const previousMonth = this.page.getByRole('button', { name: 'Previous month' });

    // Move towards the wanted month until the day is on screen (max 24 months)
    const target = date.getUTCFullYear() * 12 + date.getUTCMonth();
    const now = new Date();
    const current = now.getFullYear() * 12 + now.getMonth();
    const stepButton = target < current ? previousMonth : nextMonth;

    for (let i = 0; i < 24 && !(await dayButton.isVisible()); i++) {
      await stepButton.click();
    }

    await expect(dayButton).toBeVisible({ timeout: 10000 });
    await dayButton.click();
    await expect(this.dueDateInput).not.toHaveValue('');
    console.log(`Due date selected: ${label}`);
  }

  async selectAssignee(assignee) {
    await this.pickOption('Assign To', assignee);
  }

  async selectPriority(priority) {
    await this.pickOption('Priority', priority);
  }

  // users: comma separated names, e.g. "Anuradha,aswathy"
  async tagUsers(users) {
    const names = String(users ?? '')
      .split(',')
      .map((u) => u.trim())
      .filter(Boolean);

    if (!names.length) return;

    for (const name of names) {
      await this.selectByLabel('Tag Users').click();
      const option = this.page
        .getByRole('option', { name: new RegExp('^' + this.escapeRegExp(name) + '(\\s|$)', 'i') })
        .first();
      await expect(option).toBeVisible({ timeout: 15000 });
      await option.click();
    }

    // Close the multi-select panel
    await this.page.keyboard.press('Escape');
  }

  // Attachment is optional: when empty nothing is uploaded.
  async uploadFile(filePath) {
    const value = String(filePath ?? '').trim();
    if (!value) return;
    await this.fileInput.setInputFiles(path.resolve(value));
    await expect(this.dialog.getByText(path.basename(value)).first()).toBeVisible({
      timeout: 60000,
    });
  }

  async saveTask() {
    await expect(this.saveButton).toBeEnabled({ timeout: 15000 });
    await this.saveButton.click();

    await expect(this.snackBar).toBeVisible({ timeout: 30000 });
    const alertText = (await this.snackBar.innerText()).replace(/\s+/g, ' ').trim();
    console.log(`Completion alert: ${alertText}`);

    await expect(this.snackBar).not.toHaveClass(/toast-error/);
    await expect(this.titleInput).toBeHidden({ timeout: 30000 });
  }

  // ---------------- VERIFY ----------------

  // The task must be in the expected status column and in no other column.
  async verifyTaskInStatus(title, status) {
    const expected = this.validateStatus(status);
    const taskTitle = String(title).trim();

    await expect(
      this.taskCard(expected, taskTitle).first(),
      `Task "${taskTitle}" should be listed under "${expected}"`
    ).toBeVisible({ timeout: 30000 });

    for (const other of TASK_STATUSES.filter((s) => s !== expected)) {
      await expect(
        this.taskCard(other, taskTitle),
        `Task "${taskTitle}" should not be listed under "${other}"`
      ).toHaveCount(0);
    }

    console.log(`Task "${taskTitle}" is listed under "${expected}"`);
  }

  async addTask(data) {
    await this.clickAddTask(data.Status);
    await this.enterTitle(data.Title);
    await this.selectCategory(data.Category);
    await this.enterLocation(data.Location);
    await this.enterDescription(data.Description);
    await this.selectProject(data.ProjectName);
    await this.selectDueDate(data.DueDate);
    await this.selectAssignee(data.AssignTo);
    await this.selectPriority(data.Priority);
    await this.tagUsers(data.TagUsers);
    await this.uploadFile(data.FilePath);
    await this.saveTask();
    await this.verifyTaskInStatus(data.Title, data.Status);
  }
}

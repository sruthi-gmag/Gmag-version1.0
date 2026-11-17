
import { expect } from '@playwright/test';

export class ScoutAnswerPage {
  constructor(page) {
    this.page = page;

    this.propertyMenu = page
      .getByRole('navigation')
      .getByText('Property', { exact: true });

    this.propertySearch = page.getByRole('textbox', {
      name: 'Search…',
      exact: true,
    });

    this.scoutMenu = page
      .getByRole('navigation')
      .getByText('Scout', { exact: true });

    this.scoutSearch = page.getByRole('textbox', {
      name: 'Search scouts by name,',
    });

    this.templateName = 'Residential villa';
    this.selectedScoutName = null;
  }

  // ---------------- PROPERTY ----------------

  async openProperties() {
    await expect(this.propertyMenu).toBeVisible({
      timeout: 30000,
    });

    await this.propertyMenu.click();
  }

  async selectProperty(propertyName) {
    await expect(this.propertySearch).toBeVisible({
      timeout: 15000,
    });

    await this.propertySearch.fill(String(propertyName).trim());

    const property = this.page.getByRole('heading', {
      name: String(propertyName).trim(),
      exact: true,
    });

    await expect(property).toBeVisible({
      timeout: 20000,
    });

    await property.click();
  }

  // ---------------- SCOUT ----------------

  async openScoutMenu() {
    const count = await this.scoutMenu.count();

    console.log('Scout menu matches:', count);

    if (count !== 1) {
      throw new Error(
        `Expected one Scout menu item, but found ${count}.`
      );
    }

    await expect(this.scoutMenu).toBeVisible({
      timeout: 20000,
    });

    await this.scoutMenu.click();

    await expect(this.scoutSearch).toBeVisible({
      timeout: 15000,
    });

    console.log('Scout menu opened successfully.');
  }

  async searchScout(scoutName) {
    this.selectedScoutName = String(scoutName).trim();

    await expect(this.scoutSearch).toBeVisible({
      timeout: 15000,
    });

    await this.scoutSearch.fill(this.selectedScoutName);

    console.log(
      `Searching for Scout: ${this.selectedScoutName}`
    );
  }

  async openScoutAnswer() {
    if (!this.selectedScoutName) {
      throw new Error(
        'Scout name was not selected before clicking Answer.'
      );
    }

    const scoutHeading = this.page.getByRole('heading', {
      name: this.selectedScoutName,
      exact: true,
    });

    await expect(scoutHeading).toBeVisible({
      timeout: 20000,
    });

    const scoutCard = this.page
      .locator('.app-card')
      .filter({ has: scoutHeading });

    await expect(scoutCard).toHaveCount(1, {
      timeout: 15000,
    });

    const answerButton = scoutCard.getByRole('button', {
      name: 'Answer',
      exact: true,
    });

    await expect(answerButton).toBeVisible({
      timeout: 15000,
    });

    await answerButton.click();

    console.log(
      `Clicked Answer for Scout: ${this.selectedScoutName}`
    );
  }

  // ---------------- TEMPLATE ----------------

  async selectTemplate(templateName) {
    if (
      String(templateName).trim().toLowerCase() !==
      this.templateName.toLowerCase()
    ) {
      throw new Error(
        `Only "${this.templateName}" template is allowed. Received: ${templateName}`
      );
    }

    const template = this.page.getByText(this.templateName, {
      exact: true,
    });

    await expect(template).toBeVisible({
      timeout: 20000,
    });

    await template.click();

    console.log(
      `Selected template: ${this.templateName}`
    );
  }

  // ---------------- QUESTIONS ----------------

  async expandAllSections() {
    const headers = this.page.locator(
      'mat-expansion-panel-header'
    );

    const count = await headers.count();

    for (let i = 0; i < count; i++) {
      const header = headers.nth(i);

      if (await header.isVisible()) {
        const expanded = await header.getAttribute(
          'aria-expanded'
        );

        if (expanded !== 'true') {
          await header.click();
        }
      }
    }
  }

  // occurrence = how many earlier Excel rows used the same question text.
  // Needed because e.g. "Is there water leakage?" exists in section 2 AND 5.
  async getQuestionCard(question, occurrence = 0) {
    const cards = this.page
      .locator('.questions-grid > div')
      .filter({ hasText: question });

    const count = await cards.count();

    if (count === 0) {
      throw new Error(
        `Question card not found: "${question}". Check the Excel question text and whether its section is expanded.`
      );
    }

    if (occurrence >= count) {
      throw new Error(
        `Excel has question "${question}" ${occurrence + 1} times, but the page has only ${count} matching card(s). Fix the duplicate row in the Answers sheet.`
      );
    }

    const card = cards.nth(occurrence);

    await expect(card).toBeVisible({
      timeout: 15000,
    });

    return card;
  }

  // ---------------- TEXT ANSWER ----------------

  async answerTextQuestion(card, answer) {
    const input = card.locator(
      'textarea.form-control, input.form-control'
    ).first();

    await expect(input).toBeVisible();

    await input.fill(String(answer));
  }

  // ---------------- RADIO ANSWER ----------------

  async answerRadioQuestion(card, answer) {
    const value = String(answer).trim();

    // Locate the requested radio using its accessible name.
    const radio = card.getByRole('radio', {
      name: value,
      exact: true,
    });

    // Fail fast with a clear message when Excel has an option that this
    // question does not offer (e.g. "Yes" for a 1-5 rating question).
    const options = card.getByRole('radio');
    await expect(options.first()).toBeVisible({ timeout: 10000 });

    if ((await radio.count()) === 0) {
      const available = [];
      for (const option of await options.all()) {
        available.push(await option.getAttribute('value') ??
          (await option.evaluate(el => el.labels?.[0]?.textContent?.trim())));
      }
      throw new Error(
        `Excel answer "${value}" is not an option for this question. Available options: ${available.join(', ')}`
      );
    }

    await expect(radio).toBeVisible({
      timeout: 10000,
    });

    // check() is a no-op when the radio is already selected,
    // and it is the same action codegen recorded (#mat-radio-xxx-input).
    await radio.check();

    // Verify that the requested answer was selected.
    await expect(radio).toBeChecked({
      timeout: 10000,
    });

    console.log(`Selected radio answer: ${value}`);
  }

  // ---------------- CHECKBOX ANSWER ----------------

  async answerCheckboxQuestion(card, answer) {
    const values = String(answer)
      .split(',')
      .map(value => value.trim())
      .filter(Boolean);

    for (const value of values) {
      const checkbox = card.getByRole('checkbox', {
        name: value,
        exact: true,
      });

      await expect(checkbox).toBeVisible();

      if (!(await checkbox.isChecked())) {
        await checkbox.check();
      }

      await expect(checkbox).toBeChecked();
    }
  }

  // ---------------- SELECT ANSWER ----------------

  async answerSelectQuestion(card, answer) {
    const select = card.locator('select').first();

    await expect(select).toBeVisible();

    await select.selectOption({
      label: String(answer).trim(),
    });
  }

  // ---------------- DATE CONVERSION ----------------

  parseExcelDate(answer) {
    let date;

    if (answer instanceof Date) {
      date = new Date(answer.getTime());
    } else if (typeof answer === 'number') {
      // Excel serial date conversion
      date = new Date(
        Date.UTC(1899, 11, 30) +
        answer * 24 * 60 * 60 * 1000
      );
    } else {
      const value = String(answer).trim();

      // Handle DD/MM/YYYY
      const dmy = value.match(
        /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/
      );

      // Handle DD-MM-YYYY
      const dmyDash = value.match(
        /^(\d{1,2})-(\d{1,2})-(\d{4})$/
      );

      if (dmy || dmyDash) {
        const match = dmy || dmyDash;

        const day = Number(match[1]);
        const month = Number(match[2]);
        const year = Number(match[3]);

        date = new Date(
          Date.UTC(year, month - 1, day)
        );

        // Reject invalid calendar dates
        if (
          date.getUTCFullYear() !== year ||
          date.getUTCMonth() !== month - 1 ||
          date.getUTCDate() !== day
        ) {
          throw new Error(`Invalid date value: ${value}`);
        }
      } else {
        date = new Date(value);
      }
    }

    if (!date || Number.isNaN(date.getTime())) {
      throw new Error(
        `Invalid date answer from Excel: ${answer}`
      );
    }

    return new Date(
      Date.UTC(
        date.getUTCFullYear(),
        date.getUTCMonth(),
        date.getUTCDate()
      )
    );
  }

  // ---------------- DATE ANSWER ----------------

  async answerDateQuestion(card, answer) {
    const date = this.parseExcelDate(answer);

    const day = date.getUTCDate();
    const month = date.getUTCMonth();
    const year = date.getUTCFullYear();

    const formattedDate = date.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    });

    console.log(
      `Date received from Excel: ${answer}`
    );

    console.log(
      `Converted date: ${formattedDate}`
    );

    const dateButton = card.getByRole('button', {
      name: 'Open calendar',
    });

    await expect(dateButton).toBeVisible({
      timeout: 10000,
    });

    await dateButton.click();

    // Angular Material calendar month/year header
    const periodButton = this.page.locator(
      'button.mat-calendar-period-button'
    );

    await expect(periodButton).toBeVisible({
      timeout: 10000,
    });

    // Navigate to the required month
    let reachedTargetMonth = false;

    for (let i = 0; i < 120; i++) {
      const visibleMonthYear = (
        await periodButton.innerText()
      ).trim();

      const visibleDate = new Date(
        `${visibleMonthYear} 1`
      );

      if (Number.isNaN(visibleDate.getTime())) {
        throw new Error(
          `Could not read calendar month: ${visibleMonthYear}`
        );
      }

      const visibleYear = visibleDate.getFullYear();
      const visibleMonth = visibleDate.getMonth();

      const currentMonthIndex =
        visibleYear * 12 + visibleMonth;

      const targetMonthIndex =
        year * 12 + month;

      if (currentMonthIndex === targetMonthIndex) {
        reachedTargetMonth = true;
        break;
      }

      if (currentMonthIndex < targetMonthIndex) {
        await this.page
          .getByRole('button', {
            name: 'Next month',
          })
          .click();
      } else {
        await this.page
          .getByRole('button', {
            name: 'Previous month',
          })
          .click();
      }
    }

    if (!reachedTargetMonth) {
      throw new Error(
        `Could not navigate calendar to ${formattedDate}.`
      );
    }

    const calendarDate = this.page.getByRole('button', {
      name: formattedDate,
      exact: true,
    });

    await expect(calendarDate).toBeVisible({
      timeout: 10000,
    });

    await calendarDate.click();

    console.log(
      `Selected date: ${formattedDate}`
    );
  }

  // ---------------- ANSWER QUESTION ----------------

  async answerQuestion(row, occurrence = 0) {
    const question = String(row.Question || '').trim();
    const answer = row.Answer;

    const answerType = String(
      row.AnswerType || 'text'
    )
      .trim()
      .toLowerCase();

    if (!question) {
      throw new Error(
        'A question is blank in the Excel answers sheet.'
      );
    }

    if (
      answer === undefined ||
      answer === null ||
      String(answer).trim() === ''
    ) {
      throw new Error(
        `Answer is blank in Excel for question: ${question}`
      );
    }

    const card = await this.getQuestionCard(question, occurrence);

    switch (answerType) {
      case 'text':
        await this.answerTextQuestion(card, answer);
        break;

      case 'radio':
        await this.answerRadioQuestion(card, answer);
        break;

      case 'checkbox':
        await this.answerCheckboxQuestion(card, answer);
        break;

      case 'select':
        await this.answerSelectQuestion(card, answer);
        break;

      case 'date':
        await this.answerDateQuestion(card, answer);
        break;

      default:
        throw new Error(
          `Unsupported AnswerType "${answerType}" for question: ${question}`
        );
    }

    // Optional comments
    if (
      row.Comments &&
      String(row.Comments).trim()
    ) {
      const commentField = card.locator('textarea').last();

      if (await commentField.count()) {
        await commentField.fill(
          String(row.Comments)
        );
      }
    }

    console.log(`Answered: ${question}`);
  }

  // ---------------- ANSWER ALL QUESTIONS ----------------

  async answerAllQuestions(answerRows) {
    if (!answerRows || !answerRows.length) {
      throw new Error(
        'No question rows found in the answers sheet.'
      );
    }

    await this.expandAllSections();

    const seen = new Map();

    for (const row of answerRows) {
      const question = String(row.Question || '').trim();
      const occurrence = seen.get(question) || 0;
      seen.set(question, occurrence + 1);

      await this.answerQuestion(row, occurrence);
    }

    console.log(
      `Processed ${answerRows.length} Excel question rows.`
    );
  }

  // ---------------- VERIFY ANSWERS ----------------

  async verifyAnswers(answerRows) {
    const seen = new Map();

    for (const row of answerRows) {
      const question = String(row.Question || '').trim();
      const answer = row.Answer;

      const occurrence = seen.get(question) || 0;
      seen.set(question, occurrence + 1);

      const card = await this.getQuestionCard(question, occurrence);

      const answerType = String(
        row.AnswerType || 'text'
      )
        .trim()
        .toLowerCase();

      if (answerType === 'text') {
        const input = card.locator(
          'textarea.form-control, input.form-control'
        ).first();

        await expect(input).toHaveValue(
          String(answer)
        );
      } else if (answerType === 'radio') {
        const radio = card.getByRole('radio', {
          name: String(answer).trim(),
          exact: true,
        });

        await expect(radio).toBeChecked();
      } else if (answerType === 'checkbox') {
        const values = String(answer)
          .split(',')
          .map(value => value.trim())
          .filter(Boolean);

        for (const value of values) {
          const checkbox = card.getByRole('checkbox', {
            name: value,
            exact: true,
          });

          await expect(checkbox).toBeChecked();
        }
      } else if (answerType === 'select') {
        await expect(
          card.locator('select').first()
        ).toHaveValue(String(answer));
      } else if (answerType === 'date') {
        const date = this.parseExcelDate(answer);

        const expectedDate = date.toLocaleDateString(
          'en-GB',
          {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            timeZone: 'UTC',
          }
        );

        const dateInput = card.locator(
          'input.form-control'
        ).first();

        await expect(dateInput).toHaveValue(
          expectedDate
        );
      }
    }

    console.log('Answer verification completed.');
  }

  // ---------------- COMPLETE SCOUT ----------------

  get scoutDetailsPanel() {
    return this.page
      .getByRole('complementary')
      .filter({ hasText: 'Scout Details' });
  }

  async logScoutStatus(label) {
    const text = await this.scoutDetailsPanel.innerText();
    const match = text.match(/Status\s*([^\n]+)/i);
    console.log(`${label}: ${match ? match[1].trim() : 'unknown'}`);
  }

  // Every section header must read "N / N answered".
  async verifyAllSectionsAnswered() {
    const headers = this.page.locator('mat-expansion-panel-header');
    const count = await headers.count();

    expect(count, 'No questionnaire sections found').toBeGreaterThan(0);

    for (let i = 0; i < count; i++) {
      const header = headers.nth(i);

      // Web-first assertion: retries until the counter reaches N / N.
      await expect(header).toHaveText(
        /(\d+)\s*\/\s*\1\s*answered/i,
        { timeout: 15000 }
      );

      console.log(`Section complete: ${(await header.innerText()).replace(/\s+/g, ' ')}`);
    }
  }

  async verifyScoutCompleted() {
    await this.verifyAllSectionsAnswered();

    // DOM text is "Completed"; match case-insensitively.
    await expect(this.scoutDetailsPanel).toContainText(
      /Status\s*Completed/i,
      { timeout: 20000 }
    );

    console.log('Scout status verified: Completed');
  }
}

import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage.js';
import { UpcomingBeatPage } from '../pages/UpcomingBeatPage.js';
import ExcelUtils from '../utils/ExcelUtils.js';

const loginData = ExcelUtils.readExcel('./test-data/GMAGTestData.xlsx', 'Login');
const upcomingData = ExcelUtils.readExcel('./test-data/GMAGTestData.xlsx', 'UpcomingBeat');

test.describe('GMAG - Upcoming Beats', () => {
  test.setTimeout(900000);

  test('TC_UPCOMING_001 - Answer only the upcoming beats that are inside the answer window', async ({ page }) => {
    const login = new LoginPage(page);
    const upcoming = new UpcomingBeatPage(page);
    const user = loginData[0];

    // Settings sit on the first row of the sheet
    const config = upcomingData[0];
    const windowMinutes = Number(config.AnswerWindowMinutes || 30);
    const marginMinutes = Number(config.SafetyMarginMinutes || 1);
    const lockedToCheck = Number(config.LockedBeatsToCheck || 1);
    const maxToAnswer = config.MaxBeatsToAnswer ? Number(config.MaxBeatsToAnswer) : Infinity;

    const expectStat = (key, expected, message) =>
      expect
        .poll(async () => (await upcoming.getDashboardStats())[key], { message, timeout: 30000 })
        .toBe(expected);

    // ---------- Login and open Beat Management ----------
    await login.openLoginPage();
    await login.login(user.Email, user.Password);
    await login.verifyLoginSuccessful();

    await upcoming.openPropertyModule();
    await upcoming.searchAndOpenProperty(config.PropertyName);
    await upcoming.openBeatManagement();

    // ---------- 1. Current time and the upcoming beats ----------
    console.log(`Browser time now: ${await upcoming.browserNow()}`);
    const items = await upcoming.collectUpcoming();
    test.skip(items.length === 0, 'There are no upcoming beats for this property');

    await expect(
      upcoming.beatRows.filter({ hasNotText: 'Upcoming' }),
      'Every listed row should have the Upcoming status'
    ).toHaveCount(0);

    for (const i of items) {
      console.log(`  ${i.title} | ${i.dateTimeText} | ${i.ref} | in ${i.minutes?.toFixed(1)} min`);
    }

    const { answerable, locked } = upcoming.splitByWindow(items, windowMinutes, marginMinutes);
    console.log(
      `Upcoming: ${items.length}, answerable now (within ${windowMinutes} min): ${answerable.length}, locked: ${locked.length}`
    );

    // ---------- 2. Beats outside the window cannot be answered ----------
    for (const beat of locked.slice(0, lockedToCheck)) {
      console.log(`Checking locked beat: ${beat.title} (${beat.dateTimeText})`);
      await upcoming.openByRef(beat.ref);
      await upcoming.verifyAnsweringLocked();
      await upcoming.backToList();
    }

    // ---------- 3. Beats inside the window are answered ----------
    const toAnswer = answerable.slice(0, maxToAnswer);
    if (toAnswer.length === 0) {
      console.warn(`No upcoming beat is within ${windowMinutes} minutes of now - nothing to answer.`);
      return;
    }

    let expected = await upcoming.getDashboardStats();
    console.log('Dashboard before answering:', JSON.stringify(expected));

    for (const [index, beat] of toAnswer.entries()) {
      const data = upcomingData[index % upcomingData.length];

      // Time has moved on since the list was read: the beat must still be inside the window
      const minutes = await upcoming.minutesUntil(beat.dateTimeText);
      console.log(`--- ${beat.title} (${beat.dateTimeText}) starts in ${minutes.toFixed(1)} min ---`);
      expect(minutes, `${beat.title} must be within ${windowMinutes} minutes to be answered`).toBeLessThanOrEqual(windowMinutes);

      await upcoming.openByRef(beat.ref);
      await upcoming.answerBeat(data);
      const { detected, found } = await upcoming.completeBeat();

      expect(found, `Abnormalities found vs detected before confirm (${beat.title})`).toBe(detected);

      const expectedForBeat = String(data.ExpectedAbnormalities ?? '').trim();
      if (expectedForBeat) {
        expect(found, `Abnormalities for ${beat.title} vs ExpectedAbnormalities in Excel`).toBe(Number(expectedForBeat));
      }

      await upcoming.backToList();

      expected = {
        ...expected,
        completed: expected.completed + 1,
        abnormalities: expected.abnormalities + found,
      };
      await expectStat('completed', expected.completed, `Completed card after answering ${beat.title}`);
      await expectStat('abnormalities', expected.abnormalities, `Open abnormalities card after answering ${beat.title}`);

      // It is no longer upcoming
      await expect
        .poll(async () => (await upcoming.collectUpcoming()).some((i) => i.ref === beat.ref), {
          message: `${beat.title} should leave the Upcoming list`,
          timeout: 30000,
        })
        .toBe(false);
    }

    // ---------- 4. Final dashboard ----------
    const final = await upcoming.getDashboardStats();
    console.log('Dashboard after answering:', JSON.stringify(final));
    expect(final.abnormalities, 'Open abnormalities = initial + abnormalities found').toBe(expected.abnormalities);
    expect(final.completed, 'Completed = initial + beats answered').toBe(expected.completed);
  });
});

import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage.js';
import { OverdueBeatPage } from '../pages/OverdueBeatPage.js';
import ExcelUtils from '../utils/ExcelUtils.js';

const loginData = ExcelUtils.readExcel('./test-data/GMAGTestData.xlsx', 'Login');
const overdueData = ExcelUtils.readExcel('./test-data/GMAGTestData.xlsx', 'OverdueBeat');

test.describe('GMAG - Complete Overdue Beats', () => {
  test.setTimeout(900000);

  test('TC_OVERDUE_001 - Complete all overdue beats and verify abnormalities and dashboard statuses', async ({ page }) => {
    const login = new LoginPage(page);
    const overdue = new OverdueBeatPage(page);
    const user = loginData[0];

    // The dashboard refreshes a moment after a beat is completed, so poll each value.
    const expectStat = (key, expected, message) =>
      expect
        .poll(async () => (await overdue.getDashboardStats())[key], { message, timeout: 30000 })
        .toBe(expected);

    // ---------- Login and open Beat Management ----------
    await login.openLoginPage();
    await login.login(user.Email, user.Password);
    await login.verifyLoginSuccessful();

    await overdue.openPropertyModule();
    await overdue.searchAndOpenProperty(overdueData[0].PropertyName);
    await overdue.openBeatManagement();

    // ---------- 1. Initial dashboard values ----------
    const initial = await overdue.getDashboardStats();
    console.log('Initial dashboard:', JSON.stringify(initial));

    const initialOverdue = await overdue.getOverdueCount();
    console.log(`Overdue instances in the list: ${initialOverdue}`);
    expect(initialOverdue, 'There must be at least one overdue beat to complete').toBeGreaterThan(0);
    expect(initialOverdue, 'Overdue & missed card vs overdue rows in the list').toBe(initial.overdue);

    const expectedOverdue = String(overdueData[0].ExpectedOverdueCount ?? '').trim();
    if (expectedOverdue) {
      expect(initialOverdue, 'Overdue beats listed vs ExpectedOverdueCount in Excel').toBe(Number(expectedOverdue));
    }

    expect(initial.compliancePercent, 'Compliance % should match done / due').toBe(
      Math.round((initial.complianceDone / initial.complianceDue) * 100)
    );

    // ---------- 2-4. Complete overdue beats one by one ----------
    let expected = { ...initial };

    for (let i = 0; i < initialOverdue; i++) {
      const data = overdueData[i % overdueData.length];
      console.log(`--- Overdue beat ${i + 1}/${initialOverdue} ---`);

      await overdue.filterByOverdue();
      const beatTitle = await overdue.firstOverdueTitle();
      const entriesBefore = await overdue.countAbnormalityEntries(beatTitle);
      await overdue.filterByOverdue();
      await overdue.openFirstOverdue();

      await overdue.answerBeat(data);
      const { detected, found } = await overdue.completeBeat();

      // 3a. Abnormalities on the completion screens follow the answers
      expect(found, `Abnormalities found after completion vs detected before confirm (${beatTitle})`).toBe(detected);

      const expectedForBeat = String(data.ExpectedAbnormalities ?? '').trim();
      if (expectedForBeat) {
        expect(found, `Abnormalities for ${beatTitle} vs ExpectedAbnormalities in Excel`).toBe(Number(expectedForBeat));
      }

      await overdue.backToList();

      // 3b. Dashboard cards move accordingly
      expected = {
        ...expected,
        overdue: expected.overdue - 1,
        completed: expected.completed + 1,
        complianceDone: expected.complianceDone + 1,
        abnormalities: expected.abnormalities + found,
      };
      expected.compliancePercent = Math.round((expected.complianceDone / expected.complianceDue) * 100);

      await expectStat('overdue', expected.overdue, `Overdue & missed card after completing ${beatTitle}`);
      await expectStat('completed', expected.completed, `Completed card after completing ${beatTitle}`);
      await expectStat('complianceDone', expected.complianceDone, `Compliance done after completing ${beatTitle}`);
      await expectStat('compliancePercent', expected.compliancePercent, `Compliance % after completing ${beatTitle}`);
      await expectStat('abnormalities', expected.abnormalities, `Open abnormalities card after completing ${beatTitle}`);

      // 3c. The abnormality shows up in the Open abnormalities panel
      if (found > 0) {
        await expect
          .poll(() => overdue.countAbnormalityEntries(beatTitle), {
            message: `"${beatTitle}" entries in the Open abnormalities panel`,
            timeout: 30000,
          })
          .toBeGreaterThan(entriesBefore);
      }

      expect(await overdue.getOverdueCount(), `Overdue rows after completing ${beatTitle}`).toBe(expected.overdue);
    }

    // ---------- 5. Final dashboard values ----------
    const final = await overdue.getDashboardStats();
    console.log('Final dashboard:', JSON.stringify(final));

    expect(await overdue.getOverdueCount(), 'No overdue rows should be left').toBe(0);
    expect(final.overdue, 'Overdue & missed card should be 0').toBe(0);
    expect(final.overdueBeats, 'Overdue beats count should be 0').toBe(0);
    expect(final.completed, 'Completed card = initial + every overdue beat completed').toBe(
      initial.completed + initialOverdue
    );
    expect(final.completedTotal, 'Completed total should not change').toBe(initial.completedTotal);
    expect(final.complianceDone, 'Compliance completed = initial + overdue beats completed').toBe(
      initial.complianceDone + initialOverdue
    );
    expect(final.compliancePercent, 'Compliance % should be higher than before').toBeGreaterThan(
      initial.compliancePercent
    );
    expect(final.abnormalities, 'Open abnormalities = initial + abnormalities found in all beats').toBe(
      expected.abnormalities
    );
  });
});

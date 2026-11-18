import { test } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage.js';
import { BeatPage } from '../pages/BeatPage.js';
import ExcelUtils from '../utils/ExcelUtils.js';

const loginData = ExcelUtils.readExcel('./test-data/GMAGTestData.xlsx', 'Login');
const beatData = ExcelUtils.readExcel('./test-data/GMAGTestData.xlsx', 'Beat');

test.describe('GMAG - Beat Management', () => {
  test.setTimeout(300000);

  test('TC_BEAT_001 - Add beats from Excel data and verify they are created', async ({ page }) => {
    const login = new LoginPage(page);
    const beat = new BeatPage(page);

    const user = loginData[0];

    await login.openLoginPage();
    await login.login(user.Email, user.Password);
    await login.verifyLoginSuccessful();

    await beat.openPropertyModule();
    await beat.searchAndOpenProperty(beatData[0].PropertyName);
    await beat.openBeatManagement();

    for (const [index, row] of beatData.entries()) {
      console.log(`Adding beat ${index + 1}/${beatData.length}: ${row.BeatTitle}`);

      // After a beat is verified we are on the Beat List; "Add Beat" lives on the dashboard
      if (index > 0) await beat.openBeatManagement();

      await beat.addBeat(row);
    }
  });
});

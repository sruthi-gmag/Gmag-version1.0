import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage.js';
import { HubPage } from '../pages/HubPage.js';
import ExcelUtils from '../utils/ExcelUtils.js';

const loginData = ExcelUtils.readExcel('./test-data/GMAGTestData.xlsx', 'Login');
const hubData = ExcelUtils.readExcel('./test-data/GMAGTestData.xlsx', 'Hub');

test.describe('GMAG - Hub', () => {
  test.setTimeout(300000);

  test('TC_HUB_001 - Add hub drawings from Excel data', async ({ page }) => {
    const login = new LoginPage(page);
    const hub = new HubPage(page);

    const user = loginData[0];

    await login.openLoginPage();
    await login.login(user.Email, user.Password);
    await login.verifyLoginSuccessful();

    await hub.openPropertyModule();
    await hub.searchAndOpenProperty(hubData[0].PropertyName);
    await hub.openHub();

    for (const [index, row] of hubData.entries()) {
      console.log(`Adding hub ${index + 1}/${hubData.length}: ${row.Title}`);
      await hub.addHub(row);

      await expect(
        page.getByText(String(row.Title).trim()).first()
      ).toBeVisible({ timeout: 30000 });
    }
  });
});

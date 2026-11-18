import { test } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage.js';
import { HubVersionPage } from '../pages/HubVersionPage.js';
import ExcelUtils from '../utils/ExcelUtils.js';

const loginData = ExcelUtils.readExcel('./test-data/GMAGTestData.xlsx', 'Login');
const versionData = ExcelUtils.readExcel('./test-data/GMAGTestData.xlsx', 'HubVersion');

test.describe('GMAG - Hub New Version', () => {
  test.setTimeout(300000);

  test('TC_HUB_VERSION_001 - Submit new version and verify version change', async ({ page }) => {
    const login = new LoginPage(page);
    const hubVersion = new HubVersionPage(page);

    const user = loginData[0];

    await login.openLoginPage();
    await login.login(user.Email, user.Password);
    await login.verifyLoginSuccessful();

    await hubVersion.openPropertyModule();
    await hubVersion.searchAndOpenProperty(versionData[0].PropertyName);
    await hubVersion.openHub();

    for (const [index, row] of versionData.entries()) {
      console.log(`New version ${index + 1}/${versionData.length}: ${row.DrawingTitle}`);
      await hubVersion.addNewVersion(row);
    }
  });
});

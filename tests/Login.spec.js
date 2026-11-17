
import { test } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage.js';
import ExcelUtils from '../utils/ExcelUtils.js';

const loginData = ExcelUtils.readExcel(
  './test-data/GMAGTestData.xlsx',
  'Login'
);

for (const user of loginData) {
  test(`Login - ${user.UserID || user.Email}`, async ({ page }) => {
    if (!user.Email || !user.Password) {
      throw new Error(
        `Email or Password is missing for ${
          user.UserID || 'a test user'
        } in the Login sheet.`
      );
    }

    const loginPage = new LoginPage(page);

    await loginPage.openLoginPage();
    await loginPage.login(user.Email, user.Password);
    await loginPage.verifyLoginSuccessful();
  });
}

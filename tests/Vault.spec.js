import { test } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage.js';
import { VaultPage } from '../pages/VaultPage.js';
import ExcelUtils from '../utils/ExcelUtils.js';

const vaultData = ExcelUtils.readExcel('./test-data/GMAGTestData.xlsx', 'Vault');

test.describe('GMAG - Vault', () => {
  // All rows may use the same account, so run them one at a time.
  test.describe.configure({ mode: 'default' });
  test.setTimeout(300000);

  // One test per row of the Vault sheet: add a document and verify it is listed.
  for (const [index, row] of vaultData.entries()) {
    const title = String(row.Title).trim();

    test(`TC_VAULT_${String(index + 1).padStart(3, '0')} - Add document "${title}" to the Vault`, async ({ page }) => {
      const login = new LoginPage(page);
      const vault = new VaultPage(page);

      await login.openLoginPage();
      await login.login(row.Email, row.Password);
      await login.verifyLoginSuccessful();

      await vault.openPropertyModule();
      await vault.searchAndOpenProperty(row.PropertyName);
      await vault.openVault();

      await vault.addDocument({ ...row, Title: title });
    });
  }
});

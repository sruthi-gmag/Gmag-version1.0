import { test } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage.js';
import { VaultStatusPage } from '../pages/VaultStatusPage.js';
import ExcelUtils from '../utils/ExcelUtils.js';

const statusData = ExcelUtils.readExcel('./test-data/GMAGTestData.xlsx', 'VaultStatus');

function rowsFor(scenario) {
  const rows = statusData.filter((row) => String(row.Scenario).trim() === scenario);
  if (rows.length === 0) {
    throw new Error(`No "${scenario}" row found in VaultStatus sheet.`);
  }
  return rows;
}

async function openVaultAs(page, row) {
  const login = new LoginPage(page);
  const vault = new VaultStatusPage(page);

  await login.openLoginPage();
  await login.login(row.Email, row.Password);
  await login.verifyLoginSuccessful();

  await vault.openPropertyModule();
  await vault.searchAndOpenProperty(row.PropertyName);
  await vault.openVault();

  return vault;
}

test.describe('GMAG - Vault status', () => {
  // All rows may use the same account, so run them one at a time.
  test.describe.configure({ mode: 'default' });
  test.setTimeout(300000);

  for (const row of rowsFor('Archive')) {
    test(`${row.TestCaseID} - Adding "${row.Title}" again with the same category and type archives the old document`, async ({ page }) => {
      const vault = await openVaultAs(page, row);

      // Same title, category and type; only the notes tell the two documents apart.
      const title = String(row.Title).trim();
      const code = vault.uniqueCode();
      const oldNotes = `Old version ${code}`;
      const newNotes = `New version ${code}`;

      await vault.addDocument(vault.buildDocument(row, { Title: title, Notes: oldNotes }));
      await vault.verifyCurrentDocument(title, oldNotes);

      await vault.addDocument(vault.buildDocument(row, { Title: title, Notes: newNotes }));
      await vault.verifyOldDocumentReplaced(title, oldNotes, newNotes);
      await vault.verifyDocumentArchived(title, oldNotes, newNotes, row.ExpectedStatus);
    });
  }

  // One document per row. Adding the same title again archives the earlier one, so a
  // second next action date needs its own row with a different title.
  for (const row of rowsFor('Onlead')) {
    test(`${row.TestCaseID} - Status is Onlead when the next action date has arrived and expiry is ahead`, async ({ page }) => {
      const vault = await openVaultAs(page, row);

      const data = vault.buildDocument(row, {
        Title: String(row.Title).trim(),
        Notes: `Onlead check ${vault.uniqueCode()}`,
      });

      await vault.addDocument(data);
      await vault.verifyDocumentStatus(data);
    });
  }
});

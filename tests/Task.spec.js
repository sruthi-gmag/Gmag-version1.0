import { test } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage.js';
import { TaskPage } from '../pages/TaskPage.js';
import ExcelUtils from '../utils/ExcelUtils.js';

const loginData = ExcelUtils.readExcel('./test-data/GMAGTestData.xlsx', 'Login');
const taskData = ExcelUtils.readExcel('./test-data/GMAGTestData.xlsx', 'Task');

test.describe('GMAG - Task', () => {
  test.setTimeout(180000);

  // One test per row of the Task sheet: add a task from that status column and
  // verify it is listed under that status only.
  for (const [index, row] of taskData.entries()) {
    const title = String(row.Title).trim();

    test(`TC_TASK_${String(index + 1).padStart(3, '0')} - Add task and verify it is in "${row.Status}"`, async ({ page }) => {
      const login = new LoginPage(page);
      const task = new TaskPage(page);

      const user = loginData[0];

      await login.openLoginPage();
      await login.login(user.Email, user.Password);
      await login.verifyLoginSuccessful();

      await task.openPropertyModule();
      await task.searchAndOpenProperty(row.PropertyName);
      await task.openTaskModule();

      await task.addTask({ ...row, Title: title });
    });
  }
});

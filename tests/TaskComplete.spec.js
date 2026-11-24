import { test } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage.js';
import { TaskCompletePage } from '../pages/TaskCompletePage.js';
import ExcelUtils from '../utils/ExcelUtils.js';

const loginData = ExcelUtils.readExcel('./test-data/GMAGTestData.xlsx', 'Login');
const taskData = ExcelUtils.readExcel('./test-data/GMAGTestData.xlsx', 'Task');

test.describe('GMAG - Task completion', () => {
  test.setTimeout(900000);

  test('TC_TASK_COMPLETE_001 - Complete all tasks in Not Started, In Progress, Waiting, Blocked and Verified', async ({ page }) => {
    const login = new LoginPage(page);
    const task = new TaskCompletePage(page);

    const user = loginData[0];

    await login.openLoginPage();
    await login.login(user.Email, user.Password);
    await login.verifyLoginSuccessful();

    await task.openPropertyModule();
    await task.searchAndOpenProperty(taskData[0].PropertyName);
    await task.openTaskModule();

    await task.completeAllTasks();
  });
});

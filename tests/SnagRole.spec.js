import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage.js';
import { SnagPage } from '../pages/SnagPage.js';
import {
  SnagRolePage,
  ASSIGNEE_STATUSES,
  PARTICIPANT_STATUSES,
  CREATOR_STATUSES,
} from '../pages/SnagRolePage.js';
import ExcelUtils from '../utils/ExcelUtils.js';

const snagData = ExcelUtils.readExcel('./test-data/GMAGTestData.xlsx', 'Snag');
const roleData = ExcelUtils.readExcel('./test-data/GMAGTestData.xlsx', 'SnagRoles');

test.describe('GMAG - Snag roles', () => {
  test.setTimeout(900000);

  for (const role of roleData) {
    const testCaseId = String(role.TestCaseID).trim();
    const snagCaseId = String(role.SnagTestCaseID).trim();
    const base = snagData.find((r) => String(r.TestCaseID).trim() === snagCaseId);
    if (!base) throw new Error(`SnagTestCaseID "${snagCaseId}" is not in the Snag sheet.`);

    // The creator is the user of the Snag row; the snag is given to the assignee
    // and shared with the participant.
    const snagRow = { ...base, AssignTo: role.AssignTo, Participants: role.Participants };

    test(`${testCaseId} - Creator, assignee and participant can do only what their role allows`, async ({ browser }, testInfo) => {
      const baseURL = testInfo.project.use.baseURL;

      // Each person works in their own browser session
      const signIn = async (email, password) => {
        const context = await browser.newContext({ baseURL });
        const page = await context.newPage();
        const login = new LoginPage(page);
        await login.openLoginPage();
        await login.login(email, password);
        await expect(login.propertyMenu).toBeVisible({ timeout: 90000 });
        return { context, page, roles: new SnagRolePage(page) };
      };

      let snagId;

      await test.step('Creator adds a snag for the assignee and the participant', async () => {
        const { context, page } = await signIn(base.Email, base.Password);
        const snag = new SnagPage(page);
        await snag.openPropertyModule();
        await snag.searchAndOpenProperty(snagRow.PropertyName);
        await snag.openSnagModule();

        const created = await snag.addSnag(snagRow);
        snagId = created.snagId;
        await snag.verifySnagListed(created, snagRow);
        await context.close();
      });

      await test.step('Assignee can change the status only to Open, In Progress and Closed', async () => {
        const { context, roles } = await signIn(role.AssigneeEmail, role.AssigneePassword);
        await roles.openSnagAs(snagRow, snagId, role.BusinessName);

        await roles.verifyStatusChoices('Assignee', 'Open', ASSIGNEE_STATUSES);
        await roles.snag.changeStatus('Open', { ChangeTo: 'In Progress' });

        await roles.verifyStatusChoices('Assignee', 'In Progress', ASSIGNEE_STATUSES);
        await roles.snag.changeStatus('In Progress', {
          ChangeTo: 'Closed',
          FilePath: role.FilePath,
          Remarks: role.Remarks,
        });

        await roles.verifyEditDelete('Assignee', false);
        await context.close();
      });

      await test.step('Participant can set every status, including Verified, Rejected and Reopened', async () => {
        const { context, roles } = await signIn(role.ParticipantEmail, role.ParticipantPassword);
        await roles.openSnagAs(snagRow, snagId, role.BusinessName);

        // Each status the assignee cannot set must be open to the participant
        const only = { only: false };
        await roles.verifyStatusChoices('Participant', 'Closed', PARTICIPANT_STATUSES, only);
        await roles.snag.changeStatus('Closed', { ChangeTo: 'Verified' });

        await roles.verifyStatusChoices('Participant', 'Verified', PARTICIPANT_STATUSES, only);
        await roles.snag.changeStatus('Verified', { ChangeTo: 'Rejected' });

        await roles.verifyStatusChoices('Participant', 'Rejected', PARTICIPANT_STATUSES, only);
        await roles.snag.changeStatus('Rejected', {
          ChangeTo: 'Reopened',
          FilePath: role.FilePath,
          Remarks: role.ReopenRemarks,
        });

        await roles.verifyEditDelete('Participant', false);
        await context.close();
      });

      await test.step('Creator can change every status, and can edit and delete', async () => {
        const { context, roles } = await signIn(base.Email, base.Password);
        await roles.openSnagAs(snagRow, snagId, role.BusinessName);

        await roles.verifyStatusChoices('Creator', 'Reopened', CREATOR_STATUSES);
        await roles.snag.changeStatus('Reopened', { ChangeTo: 'Open' });
        await roles.verifyStatusChoices('Creator', 'Open', CREATOR_STATUSES);
        await roles.verifyEditDelete('Creator', true);
        await roles.verifyEditFormOpens(snagId);
        await roles.deleteSnag(snagId);
        await context.close();
      });
    });
  }
});

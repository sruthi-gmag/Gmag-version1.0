
import { test, expect } from '@playwright/test';

// How long the test waits for someone to complete the human check by hand
const HUMAN_CHECK_TIMEOUT = 180000;

class YopmailPage {
  constructor(page) {
    this.page = page;

    this.inboxInput = page.getByRole('textbox', {
      name: 'Enter your chosen disposable email address',
    });

    this.checkInboxButton = page.getByRole('button', {
      name: 'Open inbox',
    });

    this.refreshButton = page.getByRole('button', {
      name: '',
    });

    // YOPmail frames
    this.inboxFrame = page.frameLocator('iframe#ifinbox');
    this.emailFrame = page.frameLocator('iframe#ifmail');

    this.inboxIframe = page.locator('iframe#ifinbox');

    // "Please confirm you're human" popup shown by YOPmail
    this.humanCheckPopup = page.locator('#r_parent');
  }

  // Pauses until the person running the test completes the human check.
  // The test never interacts with the check itself.
  async waitForManualHumanCheck() {
    if (!(await this.humanCheckPopup.isVisible())) {
      return;
    }

    // Give the test extra time so the pause does not use up its timeout
    const testInfo = test.info();
    testInfo.setTimeout(testInfo.timeout + HUMAN_CHECK_TIMEOUT);

    await this.page.bringToFront();

    console.log(
      `ACTION NEEDED: complete the human check in the browser window ` +
      `within ${HUMAN_CHECK_TIMEOUT / 1000} seconds.`
    );

    await expect(
      this.humanCheckPopup,
      'YOPmail human check was not completed in time'
    ).toBeHidden({
      timeout: HUMAN_CHECK_TIMEOUT,
    });

    console.log('Human check completed. Continuing the test.');
  }

  async openInbox(yopmailUrl, inboxUsername) {
    await this.page.goto(yopmailUrl);

    await expect(this.inboxInput).toBeVisible({
      timeout: 15000,
    });

    await this.inboxInput.fill(
      String(inboxUsername).trim()
    );

    await this.checkInboxButton.click();

    await expect(this.inboxIframe).toBeAttached({
      timeout: 15000,
    });

    console.log(`Opened YOPmail inbox: ${inboxUsername}`);
  }

  async openPasswordCreationEmail() {
    const maxAttempts = 12;

    // Find the expected GMAG email in the inbox
    const email = this.inboxFrame
      .getByRole('button')
      .filter({
        hasText: /mail\.grihamantra@gmail\.com/i,
      })
      .filter({
        hasText: /Welcome to Grihamantra - Set Your Password and Get Started/i,
      })
      .first();

    let emailFound = false;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      console.log(
        `Checking GMAG email: ${attempt}/${maxAttempts}`
      );

      await this.waitForManualHumanCheck();

      try {
        await email.waitFor({
          state: 'visible',
          timeout: 5000,
        });

        emailFound = true;

        console.log('GMAG password creation email found.');

        break;
      } catch {
        console.log(
          `GMAG email not found on attempt ${attempt}.`
        );
      }

      if (attempt < maxAttempts) {
        await this.waitForManualHumanCheck();

        await this.refreshButton.click();

        await expect(this.inboxIframe).toBeAttached({
          timeout: 10000,
        });
      }
    }

    if (!emailFound) {
      throw new Error(
        `GMAG password creation email was not received after ${maxAttempts} checks.`
      );
    }

    // Open the received email
    await this.waitForManualHumanCheck();

    await email.click();

    // Find the Create Password link inside the email
    const createPasswordLink = this.emailFrame.getByRole(
      'link',
      {
        name: 'Create Password',
        exact: true,
      }
    );

    await expect(createPasswordLink).toBeVisible({
      timeout: 30000,
    });

    // Read the unique activation URL for this signup user
    const activationUrl =
      await createPasswordLink.getAttribute('href');

    if (!activationUrl) {
      throw new Error(
        'Create Password link does not contain an activation URL.'
      );
    }

    // Validate that the link contains the expected activation token
    const parsedUrl = new URL(activationUrl, this.page.url());

    if (
      parsedUrl.hostname !== 'grihamantra-qa.web.app' ||
      !parsedUrl.pathname.includes('/resetpassword') ||
      !parsedUrl.searchParams.get('activationToken')
    ) {
      throw new Error(
        'The received Create Password link is not a valid GMAG activation URL.'
      );
    }

    console.log(
      'Unique GMAG activation link retrieved successfully.'
    );

    // Open the activation URL in a new tab
    const passwordPage = await this.page.context().newPage();

    await passwordPage.goto(activationUrl);

    await passwordPage.waitForLoadState('domcontentloaded');

    // Verify password creation page
    await expect(
      passwordPage.getByRole('heading', {
        name: /Create password/i,
      })
    ).toBeVisible({
      timeout: 30000,
    });

    console.log(
      'Create Password page opened successfully.'
    );

    return passwordPage;
  }
}

module.exports = YopmailPage;

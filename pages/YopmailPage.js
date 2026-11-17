
import { expect } from '@playwright/test';

class YopmailPage {
  constructor(page) {
    this.page = page;

    this.inboxInput = page.getByRole('textbox', {
      name: 'Login',
    });

    this.checkInboxButton = page.getByTitle(
      'Check Inbox @yopmail.com'
    );

    this.refreshButton = page.getByRole('button', {
      name: '',
    });

    // YOPmail frames
    this.inboxFrame = page.frameLocator('iframe#ifinbox');
    this.emailFrame = page.frameLocator('iframe#ifmail');

    this.inboxIframe = page.locator('iframe#ifinbox');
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

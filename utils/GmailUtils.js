
const { expect } = require('@playwright/test');
const { ImapFlow } = require('imapflow');
const { simpleParser } = require('mailparser');

// Opens the Gmail inbox, runs the action, then disconnects
async function withInbox(action) {
  if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
    throw new Error('Set GMAIL_USER and GMAIL_APP_PASSWORD in the .env file.');
  }

  const client = new ImapFlow({
    host: 'imap.gmail.com',
    port: 993,
    secure: true,
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD,
    },
    logger: false,
  });

  try {
    await client.connect();
  } catch (error) {
    throw new Error(
      `Gmail IMAP login failed: ${error.responseText || error.message}`,
      { cause: error }
    );
  }

  try {
    const lock = await client.getMailboxLock('INBOX');

    try {
      return await action(client);
    } finally {
      lock.release();
    }
  } finally {
    await client.logout();
  }
}

// The ID the next incoming email will get. Read it before signing up.
async function getNextEmailId() {
  return withInbox(async (client) => client.mailbox.uidNext);
}

// Returns the Create Password URLs from emails with ID >= firstId, newest first
async function findActivationLinks(firstId) {
  return withInbox(async (client) => {
    // No subject filter: signup and "added by admin" emails may be titled differently
    const uids = await client.search({ all: true }, { uid: true });

    // Newest first, ignoring emails that were there before this signup
    const newUids = (uids || []).filter((uid) => uid >= firstId).reverse();

    const links = [];

    for (const uid of newUids) {
      const message = await client.fetchOne(
        uid,
        { source: true },
        { uid: true }
      );

      const { html } = await simpleParser(message.source);
      const match = String(html).match(
        /<a\b[^>]*href="([^"]+)"[^>]*>(?:\s|<[^>]+>)*Create Password/i
      );

      if (match) {
        links.push(match[1].replace(/&amp;/g, '&'));
      }
    }

    return links;
  });
}

// Polls Gmail until this signup's activation email arrives
async function waitForActivationLink(firstId, timeout = 90000) {
  let link = null;

  await expect
    .poll(
      async () => (link = (await findActivationLinks(firstId))[0] || null),
      {
        message: 'GMAG password creation email was not received',
        timeout,
        intervals: [5000],
      }
    )
    .not.toBeNull();

  const url = new URL(link);

  if (
    url.hostname !== 'grihamantra-qa.web.app' ||
    !url.pathname.includes('/resetpassword') ||
    !url.searchParams.get('activationToken')
  ) {
    throw new Error('The Create Password link is not a valid GMAG activation URL.');
  }

  return link;
}

// Waits until at least this many activation emails have arrived since firstId
async function waitForActivationEmails(firstId, atLeast) {
  await expect
    .poll(async () => (await findActivationLinks(firstId)).length, {
      message: `Expected ${atLeast} GMAG activation email(s) in Gmail`,
      timeout: 90000,
      intervals: [5000],
    })
    .toBeGreaterThanOrEqual(atLeast);
}

module.exports = {
  getNextEmailId,
  waitForActivationLink,
  waitForActivationEmails,
};


import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  workers: 5,

  timeout: 120000,

  expect: {
    timeout: 15000,
  },

  use: {
    // Fail a blocked click or fill quickly instead of waiting for the test timeout
    actionTimeout: 15000,

    baseURL: 'https://grihamantra-qa.web.app',
    browserName: 'chromium',
    headless: false,

    launchOptions: {
      executablePath:
        `${process.env.LOCALAPPDATA}\\Temp\\chromium-manual-test\\chrome-win\\chrome.exe`,
    },

    screenshot: 'only-on-failure',
    video: 'off',
    trace: 'retain-on-failure',
  },

  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['allure-playwright', { outputFolder: 'allure-results' }],
  ],

  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
      },
    },
  ],
});

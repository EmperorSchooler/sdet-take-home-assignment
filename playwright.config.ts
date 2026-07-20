import { defineConfig } from '@playwright/test';
import { BASE_URL } from './tests/utils/config';

/**
 * Playwright configuration for the take-home API tests.
 *
 * `webServer` auto-starts the Reminders API before the tests run, so you can
 * simply run `npm test`. If you already have the API running (`npm run api`),
 * Playwright reuses it.
 */
export default defineConfig({
  testDir: './tests',
  testMatch: ['**/*.spec.ts'],
  fullyParallel: true,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: BASE_URL,
    extraHTTPHeaders: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
  },
  webServer: {
    command: 'npm run api',
    url: `${BASE_URL}/health`,
    reuseExistingServer: true,
    timeout: 30_000,
  },
});

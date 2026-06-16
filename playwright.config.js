// @ts-check
const { defineConfig, devices } = require('@playwright/test');

// End-to-end tests run against the CRA dev server. Playwright auto-starts it
// (reusing an already-running one locally) and drives a real browser. API calls
// are mocked per-test with page.route(...) so E2E is deterministic and needs no
// live backend; flip to a real API by pointing baseURL/webServer at it.
module.exports = defineConfig({
  testDir: './e2e',
  testMatch: '**/*.spec.js',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: {
    command: 'npm start',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: { BROWSER: 'none', PORT: '3000' },
  },
});

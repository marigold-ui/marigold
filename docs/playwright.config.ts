import { defineConfig, devices } from '@playwright/test';

// Not 3000, so a running `pnpm start` is neither reused nor in the way.
const port = 3210;

/**
 * Browser tests against a production build of the docs. Build it first with
 * `pnpm build:docs`, the server below only starts it.
 */
export default defineConfig({
  testDir: './e2e',
  outputDir: './test-results',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // No retries: a page that only sometimes logs an error is a finding.
  retries: 0,
  reporter: process.env.CI
    ? [['github'], ['list'], ['html', { open: 'never' }]]
    : 'list',
  use: {
    ...devices['Desktop Chrome'],
    baseURL: `http://localhost:${port}`,
    trace: 'retain-on-failure',
  },
  webServer: {
    command: `pnpm exec next start --port ${port}`,
    url: `http://localhost:${port}/examples`,
    reuseExistingServer: !process.env.CI,
  },
});

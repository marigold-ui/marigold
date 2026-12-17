import type { ChromaticConfig } from '@chromatic-com/playwright';
import { defineConfig, devices } from '@playwright/test';
import path from 'node:path';
import { today } from './e2e/today';

// Not 3000, so a running `pnpm start` is neither reused nor in the way.
const port = 3210;

/**
 * Browser tests against a production build of the docs. Build it first with
 * `pnpm build:docs`, the server below only starts it.
 */
export default defineConfig<ChromaticConfig>({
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
    // Most users are in Germany while the server runs in UTC, so a date that
    // renders differently in the two fails to hydrate here too.
    timezoneId: 'Europe/Berlin',
    trace: 'retain-on-failure',
    // For the screenshots, as in `.storybook/preview.tsx`.
    prefersReducedMotion: 'reduce',
  },
  webServer: {
    command: `pnpm exec next start --port ${port}`,
    url: `http://localhost:${port}/examples`,
    env: {
      // As in production. Otherwise a local run uses the machine's time zone.
      TZ: 'UTC',
      E2E_TODAY: today,
      NODE_OPTIONS: `--require "${path.join(__dirname, 'e2e/server-clock.cjs')}"`,
    },
    reuseExistingServer: !process.env.CI,
  },
});

import { defineConfig, devices } from '@playwright/test';

if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set');

// The tests empty the table, so they get their own schema and port.
const databaseUrl = new URL(process.env.DATABASE_URL);
databaseUrl.searchParams.set('schema', 'e2e');
const baseURL = 'http://localhost:3100';

export default defineConfig({
  testDir: 'e2e',
  workers: 1, // The tests share one history.
  forbidOnly: !!process.env.CI,
  use: { baseURL, screenshot: 'only-on-failure', trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'pnpm db:reset && pnpm start',
    url: baseURL,
    timeout: 120_000,
    env: { DATABASE_URL: databaseUrl.href, PORT: '3100' },
  },
});

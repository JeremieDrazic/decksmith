import { defineConfig, devices } from '@playwright/test';

import { loadStackEnv } from './src/e2e-env.js';

// Resolve the stack variables for the webServer env below. Import-safe (no guard): tools like Knip
// load this config in environments with no database. The local-host guard runs in the global setup,
// before any server starts — see src/global-setup.ts.
const env = loadStackEnv();

const API_PORT = Number(new URL(env.apiUrl).port || '3100');
const WEB_PORT = Number(process.env['E2E_WEB_PORT'] ?? '3101');
const WEB_ORIGIN = `http://localhost:${WEB_PORT}`;
const API_ORIGIN = `http://localhost:${API_PORT}`;

// Both servers run on `localhost`: the API's auth cookies are host-scoped (port-agnostic) and
// same-site across ports, so the browser sends them to the API and the web SSR forwards them —
// the same arrangement as `pnpm dev:app`. The web build must bake VITE_API_URL=API_ORIGIN.
const isCi = process.env['CI'] !== undefined;

export default defineConfig({
  testDir: './tests',
  globalSetup: './src/global-setup.ts',
  fullyParallel: true,
  // One worker in CI: a single shared test account, and logout is a global sign-out.
  workers: isCi ? 1 : undefined,
  retries: isCi ? 1 : 0,
  forbidOnly: isCi,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: WEB_ORIGIN,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    {
      command: 'pnpm --filter @decksmith/api start',
      url: `${API_ORIGIN}/api/health`,
      reuseExistingServer: !isCi,
      timeout: 120_000,
      env: {
        PORT: String(API_PORT),
        // Non-production so session cookies are set without `secure` (http on localhost).
        NODE_ENV: 'development',
        DATABASE_URL: env.databaseUrl,
        SUPABASE_URL: env.supabaseUrl,
        SUPABASE_SERVICE_ROLE_KEY: env.serviceRoleKey,
        COOKIE_SECRET: env.cookieSecret,
        CORS_ORIGIN: WEB_ORIGIN,
      },
    },
    {
      command: 'pnpm --filter @decksmith/web start',
      url: `${WEB_ORIGIN}/login`,
      reuseExistingServer: !isCi,
      timeout: 120_000,
      env: {
        PORT: String(WEB_PORT),
        NODE_ENV: 'production',
        // The web SSR reaches the API over this (it cannot use a relative path server-side).
        API_URL: API_ORIGIN,
      },
    },
  ],
});

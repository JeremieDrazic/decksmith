import { expect, test } from '@playwright/test';

import { signIn } from '../src/sign-in.js';

// The first journey (#143 §6): the whole auth loop through the assembled stack — the browser, the
// built web app, the built API and the real local Supabase stack — not mocked pieces. Each step of
// the "Build a deck" milestone adds its own journey on this same infrastructure (#142).
test('sign in, reach the dashboard, and sign out', async ({ page }) => {
  await page.goto('/login');

  await signIn(page);

  // The auth guard let us through to the dashboard.
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();

  // Sign out through the account menu (avatar trigger → Log out).
  await page.getByRole('button', { name: 'Account' }).click();
  await page.getByRole('menuitem', { name: 'Log out' }).click();

  // Logged out: back on the login page.
  await expect(page).toHaveURL(/\/login/);
});

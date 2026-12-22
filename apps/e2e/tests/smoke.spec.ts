import { expect, test, type Page } from '@playwright/test';

import { VIEWER_CARD_ID } from '../src/viewer-card-fixture.js';
import { TEST_USER } from '../src/test-user.js';

test.describe.configure({ mode: 'serial' });

/**
 * Signs in through the login UI and waits until the dashboard is reached.
 *
 * The login form is a controlled (TanStack Form) component rendered server-side, which makes two
 * things flaky to drive:
 *   - `.fill()` sets the DOM value with a single input event that the field's onChange validator
 *     does not register, so submit sees an empty field. Real per-character typing
 *     (`pressSequentially`) drives the controlled state correctly.
 *   - Acting before React has hydrated is lost: typing is reset, and a click submits the form
 *     natively (a full-page GET to `/login?`) because React has not yet attached its submit handler.
 *
 * There is no public "hydrated" signal to wait on, so the whole attempt (type → submit → land on
 * the dashboard) is retried until it takes — self-correcting without a magic sleep.
 */
async function signIn(page: Page): Promise<void> {
  const email = page.getByLabel('Email');
  const password = page.getByLabel('Password');

  await expect(async () => {
    await email.fill('');
    await email.pressSequentially(TEST_USER.email);
    await password.fill('');
    await password.pressSequentially(TEST_USER.password);
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 4000 });
  }).toPass({ timeout: 30_000 });
}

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

test('inspect real print finishes and persist automatic card interaction', async ({ page }) => {
  const browserErrors: string[] = [];
  page.on('pageerror', (error) => browserErrors.push(error.message));
  const rendererRequests: string[] = [];
  page.on('request', (request) => {
    if (/FoilScene[-.]|FoilScene\.tsx/.test(request.url())) rendererRequests.push(request.url());
  });
  await page.goto('/login');
  await signIn(page);
  await page.goto(`/cards/${VIEWER_CARD_ID}`);
  await expect(page.getByRole('heading', { name: 'Viewer journey fixture' })).toBeVisible();
  await expect(page.getByRole('radio', { name: 'Traditional foil' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Activate interactive view' })).toBeVisible();
  expect(rendererRequests).toHaveLength(0);
  await page.getByRole('button', { name: 'Activate interactive view' }).click();
  await expect(page.locator('canvas')).toHaveCount(1);
  await expect(page.getByText('Loading the 3D card…', { exact: true })).toHaveCount(0);
  expect(rendererRequests.length).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Use static image' }).click();
  await expect(page.locator('canvas')).toHaveCount(0);
  await page.getByRole('link', { name: 'Card appearance settings' }).click();
  const automatic = page.getByRole('checkbox', {
    name: 'Activate interactive cards automatically',
  });
  // Controlled preferences update after the server confirms the save.
  await automatic.click();
  await expect(page.getByRole('status')).toHaveText('Preferences saved');
  await page.getByRole('radio', { name: 'Hover tilt' }).click();
  await expect(automatic).toBeChecked();
  await expect(page.getByRole('status')).toHaveText('Preferences saved');
  await page.reload();
  await expect(automatic).toBeChecked();
  await expect(page.getByRole('radio', { name: 'Hover tilt' })).toBeChecked();
  await page.goto(`/cards/${VIEWER_CARD_ID}`);
  await expect(page.locator('canvas')).toHaveCount(1);
  await expect(page.getByText('Loading the 3D card…', { exact: true })).toHaveCount(0);
  const bounds = await page
    .getByRole('group', { name: 'Inspect Viewer journey fixture', exact: true })
    .boundingBox();
  if (!bounds) throw new Error('Viewer bounds are unavailable');
  await page.mouse.move(bounds.x + bounds.width * 0.5, bounds.y + bounds.height * 0.5);
  const centered = await page.locator('canvas').screenshot();
  await page.mouse.move(bounds.x + bounds.width * 0.85, bounds.y + bounds.height * 0.2);
  const tilted = await page.locator('canvas').screenshot();
  expect(tilted.equals(centered)).toBe(false);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const reduced = await page.locator('canvas').screenshot();
  await page.mouse.move(bounds.x + bounds.width * 0.2, bounds.y + bounds.height * 0.8);
  const still = await page.locator('canvas').screenshot();
  expect(still.equals(reduced)).toBe(true);
  await page.getByRole('combobox', { name: 'Printing' }).click();
  await page.getByRole('option', { name: /Viewer galaxy/ }).click();
  await expect(page.getByRole('radio', { name: 'Galaxy foil' })).toBeChecked();
  await expect(page.getByRole('radio', { name: 'Traditional foil' })).toHaveCount(0);
  await page.getByRole('combobox', { name: 'Printing' }).click();
  await page.getByRole('option', { name: /Viewer textured/ }).click();
  await expect(page.getByRole('radio', { name: 'Textured foil' })).toBeChecked();
  await expect(page.locator('canvas')).toHaveCount(0);
  await expect(page.getByRole('status')).toContainText('cannot be simulated');
  expect(browserErrors).toEqual([]);
});

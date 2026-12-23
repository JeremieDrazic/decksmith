import { expect, type Page } from '@playwright/test';

import { TEST_USER } from './test-user.js';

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
 *
 * @param page - The Playwright page, already navigated to `/login`.
 */
export async function signIn(page: Page): Promise<void> {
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

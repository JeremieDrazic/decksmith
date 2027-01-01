import { expect, test, type Page } from '@playwright/test';

import { countRenders, installRenderCounter, type RenderCount } from '../src/render-counter.js';
import { signIn } from '../src/sign-in.js';

// A render budget for the filters of /cards. On 2026-12-31 one edition pick rendered about 1,300
// components, and nothing had noticed: every check was green. This journey counts what React
// renders for a few filter interactions and fails above a ceiling, so the next such regression
// fails a pull request instead of being felt by a user.
//
// The counts are the same on a development and on a production build, and from one run to the
// next: 72, 87 and 45 against the local database when the budget was set. CI, whose database holds
// only the fixture, measured 72, 84 and 45. The margin covers that difference.
//
// Opening the edition picker was added on 2027-01-02, when its rows were found to be placed twice
// (about 200 renders; 74 since). Its rows must not render at all while it opens. 30 of the 74 were
// the 15 edition symbols in view drawing themselves as their drawing arrived, which CI's fixture
// does not have: the measure is a second opening, 44 both locally and in CI.
//
// The ceilings are not targets. Each is the count measured when the budget was last set, plus
// MARGIN for the little that may differ between two machines. A pull request that needs to raise
// one says why in its Learned section; one that lowers a count lowers its ceiling with it
// (coding-rules.md § Re-renders).
const MARGIN = 5;
const BUDGET = {
  /** Opening the edition picker in the Filters drawer. */
  openPicker: 44 + MARGIN,
  /** Picking a first edition in the Filters drawer. */
  firstEdition: 72 + MARGIN,
  /** Adding a second edition to the first. */
  secondEdition: 87 + MARGIN,
  /** Removing an active-filter chip above the results. */
  removeChip: 45 + MARGIN,
};

/** A count within its ceiling; on failure, the components that rendered are in the message. */
function expectWithinBudget(count: RenderCount, ceiling: number, label: string): void {
  // Printed on every run, so a count that drifts under its ceiling is still seen in the log.
  console.log(
    `render budget — ${label}: ${String(count.rerenders)} re-renders (ceiling ${String(ceiling)})`
  );
  // A counter that sees nothing would pass every budget: React must have rendered something.
  expect(count.rerenders, `${label}: the counter saw no render`).toBeGreaterThan(0);
  expect(count.rerenders, `${label} re-rendered: ${count.byComponent}`).toBeLessThanOrEqual(
    ceiling
  );
}

/** Opens the Filters drawer, retrying until React has hydrated its button. */
async function openFilters(page: Page): Promise<void> {
  const edition = page.getByRole('combobox', { name: 'Edition', exact: true });
  await expect(async () => {
    if (!(await edition.isVisible())) {
      await page.getByRole('button', { name: /^Filters/ }).click();
    }
    await expect(edition).toBeVisible({ timeout: 1500 });
  }).toPass({ timeout: 15_000 });
}

test('a filter change on /cards renders within its budget', async ({ page }) => {
  await installRenderCounter(page);
  await page.goto('/login');
  await signIn(page);

  // The fixture's three cards, each in its own edition: the same data locally and in CI.
  await page.goto('/cards?q=Zqtest');
  await expect(page.getByRole('status')).toHaveText('3 cards');
  await openFilters(page);

  const showResults = page.getByRole('button', { name: /^Show \d+ card/ });
  const editionSearch = page.getByRole('combobox', { name: 'Search editions' });
  const openPicker = async () => {
    await page.getByRole('combobox', { name: 'Edition', exact: true }).click();
    await expect(editionSearch).toBeFocused();
    await expect(page.getByRole('option').first()).toBeVisible();
  };
  // A first opening fetches the drawings of the edition symbols in view, and each symbol renders
  // as its drawing arrives: as many renders as the database has symbols there, none in CI. The
  // second opening has them in cache, and counts the same everywhere.
  await openPicker();
  await page.keyboard.press('Escape');
  await expect(editionSearch).toBeHidden();
  const opening = await countRenders(page, openPicker);
  expectWithinBudget(opening, BUDGET.openPicker, 'opening the edition picker');

  // Typing in the picker's search is not part of the measure: only the pick is.
  await editionSearch.pressSequentially('Zqtest Set B');
  const first = await countRenders(page, async () => {
    await page.getByRole('option', { name: 'Zqtest Set B' }).click();
    await expect(showResults).toHaveText('Show 1 card');
  });
  expectWithinBudget(first, BUDGET.firstEdition, 'first edition');

  await editionSearch.fill('');
  await editionSearch.pressSequentially('Zqtest Set C');
  const second = await countRenders(page, async () => {
    await page.getByRole('option', { name: 'Zqtest Set C' }).click();
    await expect(showResults).toHaveText('Show 2 cards');
  });
  expectWithinBudget(second, BUDGET.secondEdition, 'second edition');

  // Close the drawer: the chips above the results are then the only thing to act on.
  await showResults.click();
  await expect(showResults).toBeHidden();
  await expect(page.getByRole('status')).toHaveText('2 cards');

  const removal = await countRenders(page, async () => {
    await page.getByRole('button', { name: 'Remove Edition: ZQB filter' }).click();
    await expect(page.getByRole('status')).toHaveText('1 card');
  });
  expectWithinBudget(removal, BUDGET.removeChip, 'chip removal');
});

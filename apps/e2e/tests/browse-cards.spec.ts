import { expect, test } from '@playwright/test';

import { signIn } from '../src/sign-in.js';

// The "Build a deck" milestone's first journey (#142 step 1): browse and filter cards through the
// assembled stack — the browser, the built web app, the built API and the real local Supabase stack
// seeded with the card fixture (see src/card-fixture.ts). It exercises the production /cards page:
// SSR loader + search + colour filter, all driven from the URL.
test('browse, search and filter cards', async ({ page }) => {
  await page.goto('/login');
  await signIn(page);

  await page.goto('/cards');
  await expect(page.getByRole('heading', { name: 'Cards', level: 1 })).toBeVisible();

  // `type="search"` exposes the field as a searchbox, inside the `role="search"` landmark.
  const search = page.getByRole('searchbox', { name: 'Search cards' });

  // Commit the search, retrying until React has hydrated and the results render — the same
  // SSR-hydration caveat as the login form, with no public "hydrated" signal to await.
  await expect(async () => {
    await search.fill('');
    await search.pressSequentially('Zqtest');
    await search.press('Enter');
    await expect(page.getByText('Zqtest Emberwing')).toBeVisible({ timeout: 4000 });
  }).toPass({ timeout: 30_000 });

  // All three fixture cards share the token.
  await expect(page.getByText('Zqtest Tideseer')).toBeVisible();
  await expect(page.getByText('Zqtest Grovecaller')).toBeVisible();

  // The polite status region announces the count to assistive tech — this is the
  // route → live-region wiring that story-level axe cannot see (the status logic itself
  // is unit-tested in card-results-status.test.ts). Three matches on a single page.
  await expect(page.getByRole('status')).toHaveText('3 cards');

  // Rarity is a multiple choice combined with OR: Rare + Uncommon keeps two cards, and the list
  // stays open while picking.
  await page.getByRole('combobox', { name: /^Rarity/ }).click();
  await page.getByRole('option', { name: 'Rare' }).click();
  await page.getByRole('option', { name: 'Uncommon' }).click();
  await page.keyboard.press('Escape');
  await expect(page.getByText('Zqtest Emberwing')).toHaveCount(0);
  await expect(page.getByText('Zqtest Tideseer')).toBeVisible();
  await expect(page.getByText('Zqtest Grovecaller')).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('2 cards');
  await expect(page).toHaveURL(/rarities=.*uncommon.*rare/);
  // Each rarity is its own `Criterion: Value` chip. It opens its own editor (the panel's rarity
  // control) anchored to it, and closing it brings focus back to the chip.
  const rareChip = page.getByRole('button', { name: 'Edit Rarity: Rare', exact: true });
  await rareChip.click();
  await expect(page.getByRole('dialog', { name: 'Edit Rarity' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(rareChip).toBeFocused();
  // Its cross removes only that rarity; removing both brings the three cards back.
  await page.getByRole('button', { name: 'Remove Rarity: Rare filter' }).click();
  await page.getByRole('button', { name: 'Remove Rarity: Uncommon filter' }).click();
  await expect(page.getByRole('status')).toHaveText('3 cards');

  // Filtering by red narrows to the single red card. On desktop the colours live in a
  // popover opened from the "Colours" button; close it afterwards so it doesn't overlay.
  await page.getByRole('button', { name: 'Colours' }).click();
  await page.getByRole('button', { name: 'Red' }).click();
  await page.keyboard.press('Escape');
  await expect(page.getByText('Zqtest Emberwing')).toBeVisible();
  await expect(page.getByText('Zqtest Tideseer')).toHaveCount(0);
  await expect(page.getByText('Zqtest Grovecaller')).toHaveCount(0);

  // The live region re-announces the narrowed count (a single red match).
  await expect(page.getByRole('status')).toHaveText('1 card');

  // The filter is reflected in the URL (shareable browse state).
  await expect(page).toHaveURL(/colors/);

  // A search with no matches announces the empty state in the status region and renders
  // the empty UI (rather than a stale grid or a bogus count).
  await expect(async () => {
    await search.fill('');
    await search.pressSequentially('Zqtestnomatch');
    await search.press('Enter');
    await expect(page.getByRole('status')).toHaveText('No matches', { timeout: 4000 });
  }).toPass({ timeout: 30_000 });
  await expect(page.getByRole('heading', { name: 'No cards found' })).toBeVisible();

  // Mana value filters through the same URL → SSR loader → API → DB path (the control's own
  // interaction is covered by CardManaValueFilter's stories). The fixture cards have distinct
  // mana values (2, 4, 6), so `cmcMax=2` keeps only the cheapest one, server-rendered.
  await page.goto('/cards?q=Zqtest&cmcMax=2');
  await expect(page.getByText('Zqtest Emberwing')).toBeVisible();
  await expect(page.getByText('Zqtest Tideseer')).toHaveCount(0);
  await expect(page.getByText('Zqtest Grovecaller')).toHaveCount(0);
  await expect(page.getByRole('status')).toHaveText('1 card');

  // Format legality filters through the same URL → SSR → API path. Only Emberwing is
  // modern-legal in the fixture, so `formats=["modern"]` keeps just that card (array params are
  // JSON-encoded in the URL).
  await page.goto(`/cards?q=Zqtest&formats=${encodeURIComponent('["modern"]')}`);
  await expect(page.getByText('Zqtest Emberwing')).toBeVisible();
  await expect(page.getByText('Zqtest Tideseer')).toHaveCount(0);
  await expect(page.getByText('Zqtest Grovecaller')).toHaveCount(0);
  await expect(page.getByRole('status')).toHaveText('1 card');

  // Set/edition is a multi-select array param (like colours), driven through the UI
  // rather than a hand-written URL. Each fixture card is in a distinct set; choosing both
  // "Zqtest Set B" and "Zqtest Set C" in the Filters drawer keeps their two cards (the
  // sets are ORed), proving the multi-select — not Set A's Emberwing.
  await page.goto('/cards?q=Zqtest');
  await expect(page.getByRole('status')).toHaveText('3 cards');
  // Exact: the popup's "Search editions" field is also a combobox.
  const edition = page.getByRole('combobox', { name: 'Edition', exact: true });
  // Open the Filters drawer, retrying until React has hydrated the trigger (the same
  // post-navigation hydration guard the search uses); the visibility check keeps a
  // retry from toggling an already-open drawer shut.
  await expect(async () => {
    if (!(await edition.isVisible())) {
      await page.getByRole('button', { name: 'Filters' }).click();
    }
    await expect(edition).toBeVisible({ timeout: 1500 });
  }).toPass({ timeout: 15_000 });
  // The trigger opens a popup whose search field sits on top of the edition checklist.
  await edition.click();
  const editionSearch = page.getByRole('combobox', { name: 'Search editions' });
  await editionSearch.pressSequentially('Zqtest Set B');
  await page.getByRole('option', { name: 'Zqtest Set B' }).click();
  // The popup stays open for more (multi-select); add a second edition.
  await editionSearch.fill('');
  await editionSearch.pressSequentially('Zqtest Set C');
  await page.getByRole('option', { name: 'Zqtest Set C' }).click();
  // Close the drawer so it and the combobox's live regions unmount, leaving only the
  // page's result status (otherwise several role="status" elements match).
  await page.getByRole('button', { name: /^Show \d+ card/ }).click();
  await expect(edition).toBeHidden();
  await expect(page.getByText('Zqtest Tideseer')).toBeVisible();
  await expect(page.getByText('Zqtest Grovecaller')).toBeVisible();
  await expect(page.getByText('Zqtest Emberwing')).toHaveCount(0);
  await expect(page.getByRole('status')).toHaveText('2 cards');

  // Finish is a multiple choice combined with OR. Grovecaller is the only etched card and
  // Emberwing the only foil one, so Etched + Foil keeps those two, Tideseer (nonfoil) drops.
  await page.goto('/cards?q=Zqtest');
  await expect(page.getByRole('status')).toHaveText('3 cards');
  // Exact, so this matches only the toggle, not the "Remove Finish: Etched filter" chip button
  // that appears once a finish is selected.
  const etched = page.getByRole('button', { name: 'Etched', exact: true });
  await expect(async () => {
    if (!(await etched.isVisible())) {
      await page.getByRole('button', { name: 'Filters' }).click();
    }
    await expect(etched).toBeVisible({ timeout: 1500 });
  }).toPass({ timeout: 15_000 });
  await etched.click();
  await page.getByRole('button', { name: 'Foil', exact: true }).click();
  await page.getByRole('button', { name: /^Show \d+ card/ }).click();
  await expect(etched).toBeHidden();
  await expect(page.getByText('Zqtest Grovecaller')).toBeVisible();
  await expect(page.getByText('Zqtest Emberwing')).toBeVisible();
  await expect(page.getByText('Zqtest Tideseer')).toHaveCount(0);
  await expect(page.getByRole('status')).toHaveText('2 cards');

  // Colour identity (subset) is an array param, driven through the UI. Each fixture card
  // is mono-coloured, so a red identity keeps only the red Emberwing (R ⊆ {R}; the blue
  // and green cards are not).
  await page.goto('/cards?q=Zqtest');
  await expect(page.getByRole('status')).toHaveText('3 cards');
  // Exact, so it matches only the toggle, not the "Remove Color identity: Red filter" chip.
  const identityRed = page.getByRole('button', { name: 'Identity · Red', exact: true });
  await expect(async () => {
    if (!(await identityRed.isVisible())) {
      await page.getByRole('button', { name: 'Filters' }).click();
    }
    await expect(identityRed).toBeVisible({ timeout: 1500 });
  }).toPass({ timeout: 15_000 });
  await identityRed.click();
  await page.getByRole('button', { name: /^Show \d+ card/ }).click();
  await expect(identityRed).toBeHidden();
  await expect(page.getByText('Zqtest Emberwing')).toBeVisible();
  await expect(page.getByText('Zqtest Tideseer')).toHaveCount(0);
  await expect(page.getByText('Zqtest Grovecaller')).toHaveCount(0);
  await expect(page.getByRole('status')).toHaveText('1 card');

  // Card type is a text filter: each term is a case-insensitive substring of the type line,
  // committed in the drawer field; terms are ANDed by default, ORed with the label-row operator.
  // No card is both a Phoenix and a Sorcery, but Any keeps Emberwing (Phoenix) and Grovecaller.
  await page.goto('/cards?q=Zqtest');
  await expect(page.getByRole('status')).toHaveText('3 cards');
  const cardType = page.getByRole('textbox', { name: 'Card type' });
  await expect(async () => {
    if (!(await cardType.isVisible())) {
      await page.getByRole('button', { name: 'Filters' }).click();
    }
    await expect(cardType).toBeVisible({ timeout: 1500 });
  }).toPass({ timeout: 15_000 });
  await cardType.fill('Phoenix');
  await cardType.press('Enter');
  await cardType.fill('Sorcery');
  await cardType.press('Enter');
  await page
    .getByRole('toolbar', { name: 'Card type match' })
    .getByRole('button', { name: 'Any' })
    .click();
  await page.getByRole('button', { name: /^Show \d+ card/ }).click();
  // Wait for the drawer to close before asserting the single results status (the open
  // drawer also renders a live `role="status"` count).
  await expect(cardType).toBeHidden();
  await expect(page.getByText('Zqtest Emberwing')).toBeVisible();
  await expect(page.getByText('Zqtest Grovecaller')).toBeVisible();
  await expect(page.getByText('Zqtest Tideseer')).toHaveCount(0);
  await expect(page.getByRole('status')).toHaveText('2 cards');
  await expect(page).toHaveURL(/cardTypeOp=or/);

  // Oracle text is a single free-text substring on the rules text (a searchbox, committed
  // with Enter), not a term field. Only Emberwing's oracle text mentions flying.
  await page.goto('/cards?q=Zqtest');
  await expect(page.getByRole('status')).toHaveText('3 cards');
  const oracle = page.getByRole('searchbox', { name: 'Oracle text' });
  await expect(async () => {
    if (!(await oracle.isVisible())) {
      await page.getByRole('button', { name: 'Filters' }).click();
    }
    await expect(oracle).toBeVisible({ timeout: 1500 });
  }).toPass({ timeout: 15_000 });
  await oracle.fill('flying');
  await oracle.press('Enter');
  await page.getByRole('button', { name: /^Show \d+ card/ }).click();
  await expect(oracle).toBeHidden();
  await expect(page.getByText('Zqtest Emberwing')).toBeVisible();
  await expect(page.getByText('Zqtest Tideseer')).toHaveCount(0);
  await expect(page.getByText('Zqtest Grovecaller')).toHaveCount(0);
  await expect(page.getByRole('status')).toHaveText('1 card');

  // Keyword is a multi-select over the vocabulary the sync records (served by /cards/keywords),
  // with an any/all operator once two are chosen. Emberwing carries Flying + Haste, Tideseer only
  // Flying, Grovecaller only Trample. Choosing Flying + Haste keeps the two Flying cards (OR, the
  // default); switching the operator to All narrows to Emberwing alone (AND). Driven through the UI
  // to prove the picker → URL → API path.
  await page.goto('/cards?q=Zqtest');
  await expect(page.getByRole('status')).toHaveText('3 cards');
  const keyword = page.getByRole('combobox', { name: 'Keyword', exact: true });
  await expect(async () => {
    if (!(await keyword.isVisible())) {
      await page.getByRole('button', { name: 'Filters' }).click();
    }
    await expect(keyword).toBeVisible({ timeout: 1500 });
  }).toPass({ timeout: 15_000 });
  await keyword.click();
  const keywordSearch = page.getByRole('combobox', { name: 'Search keywords' });
  await keywordSearch.pressSequentially('Flying');
  await page.getByRole('option', { name: 'Flying' }).click();
  // The popup stays open for more (multi-select); add a second keyword.
  await keywordSearch.fill('');
  await keywordSearch.pressSequentially('Haste');
  await page.getByRole('option', { name: 'Haste' }).click();
  // Two keywords selected: OR by default — the two cards carrying Flying.
  await page.getByRole('button', { name: /^Show \d+ card/ }).click();
  await expect(keyword).toBeHidden();
  await expect(page.getByText('Zqtest Emberwing')).toBeVisible();
  await expect(page.getByText('Zqtest Tideseer')).toBeVisible();
  await expect(page.getByText('Zqtest Grovecaller')).toHaveCount(0);
  await expect(page.getByRole('status')).toHaveText('2 cards');

  // Reopen and switch the operator to All (AND): only Emberwing carries both Flying and Haste.
  await expect(async () => {
    if (!(await keyword.isVisible())) {
      await page.getByRole('button', { name: 'Filters' }).click();
    }
    await expect(keyword).toBeVisible({ timeout: 1500 });
  }).toPass({ timeout: 15_000 });
  // The operator lives in the field's label row; scope to its toolbar, since the Finish picker in
  // the same drawer also has an "All" toggle.
  await page
    .getByRole('toolbar', { name: 'Keyword match' })
    .getByRole('button', { name: 'All' })
    .click();
  await page.getByRole('button', { name: /^Show \d+ card/ }).click();
  await expect(keyword).toBeHidden();
  await expect(page.getByText('Zqtest Emberwing')).toBeVisible();
  await expect(page.getByText('Zqtest Tideseer')).toHaveCount(0);
  await expect(page.getByText('Zqtest Grovecaller')).toHaveCount(0);
  await expect(page.getByRole('status')).toHaveText('1 card');
});

// On a phone, a closed long list (format) opens a sub-page that replaces the filter sheet's content
// instead of a popover stacked over it (#208), rendering the searchable list inline. This drives that
// path end to end: open the Filters sheet, tap the Format row, search and pick a format in the
// sub-page, and read the narrowed results. The viewport is set narrow so the hydrated page measures the mobile shape.
test('filter by format on a phone through the sheet sub-page', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/login');
  await signIn(page);

  await page.goto('/cards?q=Zqtest');
  await expect(page.getByRole('status')).toHaveText('3 cards');

  // Open the Filters sheet, retrying until React has hydrated the mobile shape — the Format row only
  // exists once `wide` has been corrected to the measured (narrow) viewport.
  const formatRow = page.getByRole('button', { name: /^Format/ });
  await expect(async () => {
    if (!(await formatRow.isVisible())) {
      await page.getByRole('button', { name: 'Filters' }).click();
    }
    await expect(formatRow).toBeVisible({ timeout: 1500 });
  }).toPass({ timeout: 30_000 });

  // The row opens the sub-page; the search narrows the list, and picking a format selects it (the
  // sub-page stays open for more, a multiple choice); Back returns to the filters.
  await formatRow.click();
  await page.getByRole('combobox', { name: 'Format Search formats' }).fill('mod');
  await page.getByRole('option', { name: 'Modern' }).click();
  await page.getByRole('button', { name: 'Back to filters' }).click();
  await page.getByRole('button', { name: /^Show \d+ card/ }).click();
  // Wait for the sheet to close before asserting the single result status — while it is open the
  // drawer renders its own live count (and the pickers their live regions), so several would match.
  await expect(formatRow).toBeHidden();

  // Only Emberwing is modern-legal in the fixture, and the choice is reflected in the URL.
  await expect(page).toHaveURL(/formats=.*modern/);
  await expect(page.getByText('Zqtest Emberwing')).toBeVisible();
  await expect(page.getByText('Zqtest Tideseer')).toHaveCount(0);
  await expect(page.getByText('Zqtest Grovecaller')).toHaveCount(0);
  await expect(page.getByRole('status')).toHaveText('1 card');
});

// A searchable multi-select (edition) opens the same kind of sub-page on a phone, but with an inline
// search field over a checklist (the same picker, inline) rather than a floating popup — the user ticks several and taps
// Back. This drives that: open the Edition row, search, tick two sets, and read the two cards they
// keep (the sets are ORed, so not Set A's Emberwing).
test('filter by edition on a phone through the sheet sub-page', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/login');
  await signIn(page);

  await page.goto('/cards?q=Zqtest');
  await expect(page.getByRole('status')).toHaveText('3 cards');

  // Open the Filters sheet, retrying until React has hydrated the mobile shape.
  const editionRow = page.getByRole('button', { name: /^Edition/ });
  await expect(async () => {
    if (!(await editionRow.isVisible())) {
      await page.getByRole('button', { name: 'Filters' }).click();
    }
    await expect(editionRow).toBeVisible({ timeout: 1500 });
  }).toPass({ timeout: 30_000 });

  // The row opens the sub-page; the search field narrows the list, then tick two editions.
  await editionRow.click();
  const search = page.getByRole('combobox', { name: 'Edition Search editions' });
  await search.fill('Zqtest Set B');
  await page.getByRole('option', { name: 'Zqtest Set B' }).click();
  await search.fill('Zqtest Set C');
  await page.getByRole('option', { name: 'Zqtest Set C' }).click();
  // Back returns to the filters, then close the sheet to leave only the page's result status.
  await page.getByRole('button', { name: 'Back to filters' }).click();
  await page.getByRole('button', { name: /^Show \d+ card/ }).click();
  await expect(editionRow).toBeHidden();

  await expect(page.getByText('Zqtest Tideseer')).toBeVisible();
  await expect(page.getByText('Zqtest Grovecaller')).toBeVisible();
  await expect(page.getByText('Zqtest Emberwing')).toHaveCount(0);
  await expect(page.getByRole('status')).toHaveText('2 cards');
});

// Keyword is a searchable multi-select *and* an any/all operator; on a phone the operator lives in the
// sub-page (no popup) and the evergreen keywords are chips under the row. This sets the operator to All
// before any keyword (it acts from the second), then picks Flying + Haste from the chips, so only
// Emberwing — which carries both — remains, proving the operator and the suggestions end to end.
test('filter by keyword on a phone through the sheet sub-page', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/login');
  await signIn(page);

  await page.goto('/cards?q=Zqtest');
  await expect(page.getByRole('status')).toHaveText('3 cards');

  const keywordRow = page.getByRole('button', { name: /^Keyword/ });
  await expect(async () => {
    if (!(await keywordRow.isVisible())) {
      await page.getByRole('button', { name: 'Filters' }).click();
    }
    await expect(keywordRow).toBeVisible({ timeout: 1500 });
  }).toPass({ timeout: 30_000 });

  // Set the operator to All (AND) with nothing selected yet, from the field's label row.
  const all = page.getByRole('toolbar', { name: 'Keyword match' }).getByRole('button', {
    name: 'All',
  });
  await all.click();
  await expect(all).toHaveAttribute('aria-pressed', 'true');

  // Pick two evergreen keywords from the chips under the row; each leaves the row once picked.
  const suggestions = page.getByRole('group', { name: 'Suggestions · Keyword' });
  await suggestions.getByRole('button', { name: 'Flying' }).click();
  await suggestions.getByRole('button', { name: 'Haste' }).click();
  await expect(suggestions.getByRole('button', { name: 'Flying' })).toHaveCount(0);
  await expect(keywordRow).toHaveAccessibleDescription('Flying, Haste');
  await page.getByRole('button', { name: /^Show \d+ card/ }).click();
  await expect(keywordRow).toBeHidden();

  // Only Emberwing carries both Flying and Haste.
  await expect(page.getByText('Zqtest Emberwing')).toBeVisible();
  await expect(page.getByText('Zqtest Tideseer')).toHaveCount(0);
  await expect(page.getByText('Zqtest Grovecaller')).toHaveCount(0);
  await expect(page.getByRole('status')).toHaveText('1 card');
});

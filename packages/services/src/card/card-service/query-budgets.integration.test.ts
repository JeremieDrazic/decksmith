import { prisma } from '@decksmith/db';
import type { CardSearchQuery } from '@decksmith/schema/card/search';
import { afterAll, describe, expect, it } from 'vitest';

import { measureQueries } from '../../test-support/measure-queries.js';
import { seedVolume } from '../../test-support/seed-volume.js';
import { listCardKeywords, listCardSets } from './card-filter-vocab.js';
import {
  autocompleteCards,
  getCardPrints,
  getCardWithPrints,
  searchCards,
} from './card-service.js';

// Query budgets: what each read of the card browser may cost the database, as ceilings. CI fails
// above them (`apps/docs/agents/backend-performance.md`). The frontend has the same thing for
// renders (`apps/e2e/README.md` § Render budgets).
//
// A budget has two numbers.
// - `statements` is the round trips: each costs about 30 ms in production whatever it reads. It is
//   exact, and checked on any database that holds a real volume.
// - `pages` is what the statements read: about 1 ms each when the database fetches them from disk.
//   It is checked on the synthetic catalog only (`seedVolume`), where every run reads the same
//   pages. The ceiling is about one and a half times the measure: it is there for the orders of
//   magnitude. The search this file was written after read 35,000 pages where it now reads 500.
//
// Raising a budget is a decision: say why in the PR. `QUERY_BUDGET_REPORT=1` prints the measures,
// on a copy of production too: that is the figure a PR gives for a new query.

const volume = await seedVolume();

/** One page of results, as the browser asks for it. */
function search(filters: Partial<CardSearchQuery> = {}): CardSearchQuery {
  return { page: 1, limit: 20, ...filters };
}

/** The values that make a query do its worst, read from the data (rule 3). */
async function worstValues(): Promise<{ oldEdition: string; mostPrinted: string }> {
  if (volume === 'none') return { oldEdition: '', mostPrinted: '' };

  // The oldest edition with a real number of cards: newest first, its cards come last.
  const [oldest] = await prisma.$queryRaw<[{ set_code: string }]>`
    SELECT p.set_code
    FROM card_print_sets p
    WHERE (SELECT count(*) FROM cards c WHERE c.sets && ARRAY[p.set_code]) >= 100
    ORDER BY p.released_at ASC NULLS LAST, p.set_code
    LIMIT 1
  `;
  // The card with the most prints: the longest detail page.
  const [mostPrinted] = await prisma.$queryRaw<[{ oracle_id: string }]>`
    SELECT oracle_id FROM card_prints GROUP BY oracle_id ORDER BY count(*) DESC, oracle_id LIMIT 1
  `;
  return { oldEdition: oldest.set_code, mostPrinted: mostPrinted.oracle_id };
}

const { oldEdition, mostPrinted } = await worstValues();

/** One row per read: its name, its ceiling of statements, its ceiling of pages, the call. */
type Budget = [name: string, statements: number, pages: number, work: () => Promise<unknown>];

const BUDGETS: Budget[] = [
  // The default page. Most of its pages are the total shown above the grid: every card counted.
  ['search, no filter', 1, 600, () => searchCards(search())],
  ['search, no filter, by name', 1, 600, () => searchCards(search({ sort: 'name' }))],
  ['search, no filter, page 50', 1, 2000, () => searchCards(search({ page: 50 }))],
  // The oldest edition, a large one: sorted newest first, every other card comes before its own.
  ['search, old edition', 1, 800, () => searchCards(search({ sets: [oldEdition] }))],
  [
    'search, old edition, by name',
    1,
    800,
    () => searchCards(search({ sets: [oldEdition], sort: 'name' })),
  ],
  [
    'search, old edition and a rarity',
    1,
    1500,
    () => searchCards(search({ sets: [oldEdition], rarities: ['rare'] })),
  ],
  // The broadest values: a large share of the catalog matches, and every match is counted. These
  // three read the whole table (4,300 pages): a known cost, not a target.
  ['search, rarity common', 1, 5000, () => searchCards(search({ rarities: ['common'] }))],
  ['search, colour green', 1, 5000, () => searchCards(search({ colors: ['G'] }))],
  [
    'search, keyword and mana value',
    1,
    5000,
    () => searchCards(search({ keywords: ['Flying'], keywordsOp: 'or', cmcMax: 2, sort: 'name' })),
  ],
  ['search, text, by relevance', 1, 1300, () => searchCards(search({ query: 'dragon' }))],
  ['autocomplete', 1, 550, () => autocompleteCards('dragon')],
  ['edition list', 1, 40, () => listCardSets()],
  ['keyword list', 1, 10, () => listCardKeywords()],
  // The most reprinted card. Three statements: the card, its faces, its prints.
  ['card with its prints', 3, 1300, () => getCardWithPrints(mostPrinted)],
  ['prints of a card', 1, 1300, () => getCardPrints(mostPrinted, 'date')],
];

const measured: string[] = [];

afterAll(() => {
  if (process.env['QUERY_BUDGET_REPORT'] === '1') process.stdout.write(`${measured.join('\n')}\n`);
});

describe.skipIf(volume === 'none')('query budgets of the card browser', () => {
  it.each(BUDGETS)('%s', async (name, statements, pages, work) => {
    const cost = await measureQueries(work);
    // A page ceiling is the synthetic catalog's: another catalog reads other pages.
    const ceiling = volume === 'synthetic' ? `/${pages}` : '';
    measured.push(
      `${name.padEnd(36)} statements ${cost.statements}/${statements}  pages ${cost.pages}${ceiling}`
    );

    const help = 'See apps/docs/agents/backend-performance.md before raising a budget.';
    expect(
      cost.statements,
      `${name}: ${cost.statements} statements, budget ${statements}. ${help}`
    ).toBeLessThanOrEqual(statements);
    if (volume !== 'synthetic') return;
    expect(
      cost.pages,
      `${name}: ${cost.pages} pages read, budget ${pages}. ${help}`
    ).toBeLessThanOrEqual(pages);
  });
});

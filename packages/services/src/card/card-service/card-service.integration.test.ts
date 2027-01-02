// Integration tests for the card-service raw-SQL queries, against a REAL Postgres (#143 §5).
//
// What mocked Prisma cannot prove and these tests do: that the SQL is valid, that full-text ranking
// weights name above oracle text, that trigram autocomplete orders by match position, that the
// array / JSON filters and the newest-print image join behave, that pagination is stable on a
// tie, and that the two precomputed lists (materialized views) exist and follow a refresh. Each test queries a made-up token unique to its fixture rows (see card-fixture.ts), so it is
// deterministic even against a database that also holds the real Scryfall sync.
//
// Requires DATABASE_URL at a throwaway local Postgres — guarded by test-support/integration-env.ts.
// Run with `pnpm test:integration`; not part of `pnpm verify`.

import { prisma, refreshCardVocabularies } from '@decksmith/db';
import type { CardSearchQuery } from '@decksmith/schema/card/search';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { listCardKeywords, listCardSets } from './card-filter-vocab.js';
import { autocompleteCards, searchCards, type CardSearchRow } from './card-service.js';
import {
  cleanCardFixture,
  EXPECTED_NEWEST_IMAGE,
  EXPECTED_NEWEST_PRINT,
  EXPECTED_OLDER_IMAGE,
  EXPECTED_OLDER_PRINT,
  KEYWORDS,
  seedCardFixture,
  TOKEN,
} from '../../test-support/card-fixture.js';

/** A search query with page/limit defaulted, so each test states only what it exercises. */
function search(overrides: Partial<CardSearchQuery> & { query: string }): CardSearchQuery {
  return { page: 1, limit: 20, ...overrides };
}

/** The codes the edition list offers. */
async function listedCodes(): Promise<string[]> {
  const sets = await listCardSets();
  return sets.map((set) => set.code);
}

beforeAll(async () => {
  await seedCardFixture(prisma);
});

afterAll(async () => {
  await cleanCardFixture(prisma);
  await prisma.$disconnect();
});

describe('autocompleteCards (trigram)', () => {
  it('matches a name substring and orders by match position, then name', async () => {
    const rows = await autocompleteCards(TOKEN.autocomplete);

    // position 1: "Snurfle" before "Snurfle Alpha" (name tie-break); position 6: "Mega Snurfle".
    expect(rows.map((r) => r.name)).toEqual(['Snurfle', 'Snurfle Alpha', 'Mega Snurfle']);
  });

  it('returns nothing for a term no card contains', async () => {
    expect(await autocompleteCards('zzxqnevermatch')).toEqual([]);
  });
});

describe('searchCards — full-text ranking', () => {
  it('ranks a name match (weight A) above an oracle-text match (weight C)', async () => {
    const { rows, total } = await searchCards(search({ query: TOKEN.fts }));

    expect(total).toBe(2);
    expect(rows.map((r) => r.oracle_id)).toEqual(['itest-fts-name', 'itest-fts-text']);
  });
});

describe('searchCards — filters', () => {
  it('filters by colour (array overlap)', async () => {
    const { rows, total } = await searchCards(search({ query: TOKEN.filter, colors: ['R'] }));

    expect(total).toBe(2);
    expect(rows.map((r) => r.oracle_id).sort()).toEqual(['itest-fil-r', 'itest-fil-rg']);
  });

  it('filters by max converted mana cost', async () => {
    const { rows, total } = await searchCards(search({ query: TOKEN.filter, cmcMax: 2 }));

    expect(total).toBe(1);
    expect(rows[0]?.oracle_id).toBe('itest-fil-r');
  });

  it('filters by format legality (JSON lookup; multiple formats are ORed)', async () => {
    const { rows, total } = await searchCards(
      search({ query: TOKEN.filter, formats: ['standard'] })
    );

    expect(total).toBe(2);
    expect(rows.map((r) => r.oracle_id).sort()).toEqual(['itest-fil-r', 'itest-fil-rg']);

    // The blue card is legal only in Modern: Standard + Modern keeps all three legal cards.
    const either = await searchCards(
      search({ query: TOKEN.filter, formats: ['standard', 'modern'] })
    );
    expect(either.rows.map((r) => r.oracle_id).sort()).toEqual([
      'itest-fil-r',
      'itest-fil-rg',
      'itest-fil-u',
    ]);
  });

  it('filters by set/edition (array overlap; multiple sets are ORed)', async () => {
    // Two fixture cards carry distinct set codes (the rest share 'tst'). Selecting both
    // keeps both — overlap is OR, not AND; a single set narrows to its one card.
    const both = await searchCards(search({ query: TOKEN.filter, sets: ['zqtsa', 'zqtsb'] }));
    expect(both.rows.map((r) => r.oracle_id).sort()).toEqual(['itest-fil-r', 'itest-fil-u']);

    const one = await searchCards(search({ query: TOKEN.filter, sets: ['zqtsa'] }));
    expect(one.rows.map((r) => r.oracle_id)).toEqual(['itest-fil-r']);
  });

  it('filters by colour identity (subset; colourless fits any)', async () => {
    // Subset: a card matches when its identity ⊆ the selection. Colourless (empty
    // identity) is a subset of everything, so it is kept.
    const rg = await searchCards(search({ query: TOKEN.filter, identity: ['R', 'G'] }));
    expect(rg.rows.map((r) => r.oracle_id).sort()).toEqual([
      'itest-fil-c',
      'itest-fil-r',
      'itest-fil-rg',
    ]);

    // A narrower selection drops the multi-colour card but keeps mono-red + colourless.
    const r = await searchCards(search({ query: TOKEN.filter, identity: ['R'] }));
    expect(r.rows.map((x) => x.oracle_id).sort()).toEqual(['itest-fil-c', 'itest-fil-r']);

    // `C` is colourless-only: the allowed set is empty, so only empty identities match.
    const c = await searchCards(search({ query: TOKEN.filter, identity: ['C'] }));
    expect(c.rows.map((x) => x.oracle_id)).toEqual(['itest-fil-c']);

    // `C` mixed with a colour: `C` is stripped, so it reads as "mono-red or colourless".
    const cr = await searchCards(search({ query: TOKEN.filter, identity: ['C', 'R'] }));
    expect(cr.rows.map((x) => x.oracle_id).sort()).toEqual(['itest-fil-c', 'itest-fil-r']);
  });

  it('filters by card type (terms ANDed by default, ORed on request; case-insensitive substring)', async () => {
    // A single term is a substring match on the type line: both creatures, not the
    // Instant or the Artifact.
    const creatures = await searchCards(search({ query: TOKEN.filter, cardType: ['Creature'] }));
    expect(creatures.rows.map((r) => r.oracle_id).sort()).toEqual(['itest-fil-r', 'itest-fil-rg']);

    // Two terms AND: only the type line containing both "Legendary" and "Creature".
    const legendary = await searchCards(
      search({ query: TOKEN.filter, cardType: ['Legendary', 'Creature'] })
    );
    expect(legendary.rows.map((r) => r.oracle_id)).toEqual(['itest-fil-r']);

    // No type line is both an Instant and an Artifact (AND, the default) ...
    const both = await searchCards(
      search({ query: TOKEN.filter, cardType: ['Instant', 'Artifact'] })
    );
    expect(both.rows).toHaveLength(0);
    // ... but `cardTypeOp=or` keeps either; the OR group stays inside the other conditions (the
    // fixture token still applies, so another test's Instant is not returned).
    const either = await searchCards(
      search({ query: TOKEN.filter, cardType: ['Instant', 'Artifact'], cardTypeOp: 'or' })
    );
    expect(either.rows.map((r) => r.oracle_id).sort()).toEqual(['itest-fil-c', 'itest-fil-u']);

    // Case-insensitive: a lowercase term matches the same rows.
    const lower = await searchCards(search({ query: TOKEN.filter, cardType: ['creature'] }));
    expect(lower.rows.map((r) => r.oracle_id).sort()).toEqual(['itest-fil-r', 'itest-fil-rg']);

    // A LIKE wildcard is escaped (matched literally), not treated as a pattern: no type
    // line contains a literal '%', so the result is empty — proving the escaping is wired.
    const wildcard = await searchCards(search({ query: TOKEN.filter, cardType: ['%'] }));
    expect(wildcard.rows).toHaveLength(0);
  });

  it('filters by oracle text (single case-insensitive substring, whole phrase)', async () => {
    // Each fil-* card's oracle text is "quvorn <word>"; a unique word selects one card.
    const ember = await searchCards(search({ query: TOKEN.filter, oracle: 'ember' }));
    expect(ember.rows.map((r) => r.oracle_id)).toEqual(['itest-fil-r']);

    // The whole phrase must appear contiguously: "quvorn ember" matches, but the two words
    // in the wrong order ("ember quvorn") do not — oracle is not split into ANDed terms.
    const phrase = await searchCards(search({ query: TOKEN.filter, oracle: 'quvorn ember' }));
    expect(phrase.rows.map((r) => r.oracle_id)).toEqual(['itest-fil-r']);
    const reversed = await searchCards(search({ query: TOKEN.filter, oracle: 'ember quvorn' }));
    expect(reversed.rows).toEqual([]);

    // Case-insensitive: an uppercase query matches the lowercase stored text.
    const upper = await searchCards(search({ query: TOKEN.filter, oracle: 'EMBER' }));
    expect(upper.rows.map((r) => r.oracle_id)).toEqual(['itest-fil-r']);
  });

  it('filters by finish (array overlap)', async () => {
    const foil = await searchCards(search({ query: TOKEN.filter, finishes: ['foil'] }));
    expect(foil.total).toBe(1);
    expect(foil.rows[0]?.oracle_id).toBe('itest-fil-r');

    // Overlap, not containment: a card in any of the requested finishes matches.
    const foilOrEtched = await searchCards(
      search({ query: TOKEN.filter, finishes: ['foil', 'etched'] })
    );
    expect(foilOrEtched.rows.map((r) => r.oracle_id).sort()).toEqual([
      'itest-fil-r',
      'itest-fil-rg',
    ]);
  });

  it('filters by keyword — OR (overlap, default) keeps cards with any of them', async () => {
    const either = await searchCards(
      search({ query: TOKEN.keyword, keywords: [KEYWORDS.a, KEYWORDS.b], keywordsOp: 'or' })
    );
    expect(either.rows.map((r) => r.oracle_id).sort()).toEqual([
      'itest-kw-a',
      'itest-kw-b',
      'itest-kw-both',
    ]);

    // A single keyword narrows to the cards carrying it (and never the none card).
    const one = await searchCards(search({ query: TOKEN.keyword, keywords: [KEYWORDS.a] }));
    expect(one.rows.map((r) => r.oracle_id).sort()).toEqual(['itest-kw-a', 'itest-kw-both']);
  });

  it('filters by keyword — AND (contains all) keeps only cards with every keyword', async () => {
    const both = await searchCards(
      search({ query: TOKEN.keyword, keywords: [KEYWORDS.a, KEYWORDS.b], keywordsOp: 'and' })
    );
    expect(both.rows.map((r) => r.oracle_id)).toEqual(['itest-kw-both']);
  });
});

describe('listCardKeywords', () => {
  it('keeps a keyword at the card-count floor and drops one below it', async () => {
    const all = await listCardKeywords();

    // `kept` is on five fixture cards (at the floor) → present exactly once. `dropped` is on four
    // (below the floor) → filtered out. Together they pin the threshold at exactly five. The
    // OR/AND search keywords sit on two cards each, so they are below the floor and absent too.
    expect(all.filter((kw) => kw === KEYWORDS.kept)).toEqual([KEYWORDS.kept]);
    expect(all).not.toContain(KEYWORDS.dropped);
    expect(all).not.toContain(KEYWORDS.a);
    expect(all).not.toContain(KEYWORDS.b);
  });
});

describe('listCardSets (precomputed from the prints)', () => {
  it('lists an edition that has prints, named and dated from them when `sets` lacks it', async () => {
    const sets = await listCardSets();

    expect(sets.find((set) => set.code === EXPECTED_NEWEST_PRINT.set_code)).toEqual({
      code: EXPECTED_NEWEST_PRINT.set_code,
      name: EXPECTED_NEWEST_PRINT.set_name,
      setType: null,
      parentCode: null,
      releasedAt: new Date('2023-06-01'),
      symbolVersion: null,
    });
  });

  it('shows a print written after the last refresh only once the lists are refreshed', async () => {
    const late = { scryfallId: 'itest-print-late', setCode: 'zqlate' };
    await prisma.cardPrint.create({
      data: {
        ...late,
        oracleId: 'itest-img',
        collectorNumber: '900',
        rarity: 'common',
        finishes: ['nonfoil'],
        prices: {},
      },
    });

    try {
      // The list is the stored result of the last refresh: the new print is not in it yet.
      expect(await listedCodes()).not.toContain(late.setCode);

      await refreshCardVocabularies();
      expect(await listedCodes()).toContain(late.setCode);
    } finally {
      await prisma.cardPrint.delete({ where: { scryfallId: late.scryfallId } });
      await refreshCardVocabularies();
    }
  });
});

describe('listCardSets (set details stored with the list)', () => {
  const code = EXPECTED_NEWEST_PRINT.set_code;

  /** The edition as the list gives it now. */
  async function listed() {
    const sets = await listCardSets();
    return sets.find((set) => set.code === code);
  }

  it('details an edition from the sets table once the list is refreshed', async () => {
    await prisma.mtgSet.create({
      data: {
        code,
        name: 'Itest Reference Name',
        setType: 'expansion',
        parentSetCode: 'zqparent',
        releasedAt: new Date('2023-05-01'),
        iconSourceUri: 'https://svgs.scryfall.io/sets/itest.svg?1',
      },
    });

    try {
      // Written after the last refresh: the list still shows the edition as its prints name it.
      const before = await listed();
      expect(before?.name).toBe(EXPECTED_NEWEST_PRINT.set_name);

      await refreshCardVocabularies();
      expect(await listed()).toEqual({
        code,
        name: 'Itest Reference Name',
        setType: 'expansion',
        parentCode: 'zqparent',
        // The set's own date wins over its latest print's (2023-06-01).
        releasedAt: new Date('2023-05-01'),
        symbolVersion: expect.stringMatching(/^[0-9a-f]{12}$/) as string,
      });
    } finally {
      await prisma.mtgSet.delete({ where: { code } });
      await refreshCardVocabularies();
    }
  });
});

describe('searchCards — pagination', () => {
  it('pages stably across a tie, using the oracle_id tie-break', async () => {
    const page1 = await searchCards(
      search({ query: TOKEN.paginate, sort: 'released', limit: 2, page: 1 })
    );
    const page2 = await searchCards(
      search({ query: TOKEN.paginate, sort: 'released', limit: 2, page: 2 })
    );

    expect(page1.total).toBe(3);
    expect(page1.rows.map((r) => r.oracle_id)).toEqual(['itest-pag-a', 'itest-pag-b']);
    expect(page2.rows.map((r) => r.oracle_id)).toEqual(['itest-pag-c']);
    expect(page2.total).toBe(3);
  });

  it('still reports the total on a page past the last one', async () => {
    const page3 = await searchCards(
      search({ query: TOKEN.paginate, sort: 'released', limit: 2, page: 3 })
    );

    expect(page3).toEqual({ rows: [], total: 3 });
  });

  it('reads the catalog total the last refresh stored when there is no filter', async () => {
    const [{ count }] = await prisma.$queryRaw<[{ count: number }]>`
      SELECT count(*)::integer AS count FROM cards
    `;

    const firstPage = await searchCards({ page: 1, limit: 2 });
    const pastTheEnd = await searchCards({ page: count + 1, limit: 2 });

    expect(firstPage.rows).toHaveLength(2);
    expect(firstPage.total).toBe(count);
    expect(pastTheEnd).toEqual({ rows: [], total: count });
  });

  it('keeps the stored catalog total until the next refresh', async () => {
    const before = await searchCards({ page: 1, limit: 1 });
    await prisma.card.create({
      data: {
        oracleId: 'itest-unrefreshed',
        name: 'Unrefreshed',
        cmc: 0,
        layout: 'normal',
        legalities: {},
        scryfallUri: 'https://scryfall.test/itest-unrefreshed',
      },
    });

    try {
      const stale = await searchCards({ page: 1, limit: 1 });
      await refreshCardVocabularies();
      const refreshed = await searchCards({ page: 1, limit: 1 });

      expect(stale.total).toBe(before.total);
      expect(refreshed.total).toBe(before.total + 1);
    } finally {
      await prisma.card.delete({ where: { oracleId: 'itest-unrefreshed' } });
      await refreshCardVocabularies();
    }
  });

  it('reports zero for a search nothing matches', async () => {
    expect(await searchCards(search({ query: 'itestnosuchtoken' }))).toEqual({
      rows: [],
      total: 0,
    });
  });

  it('sorts a filtered result by each sort, with the same cards and total', async () => {
    const byRelease = await searchCards(search({ query: TOKEN.paginate, sort: 'released' }));
    const byName = await searchCards(search({ query: TOKEN.paginate, sort: 'name' }));
    const byCmc = await searchCards(search({ query: TOKEN.paginate, sort: 'cmc' }));
    const byRelevance = await searchCards(search({ query: TOKEN.paginate, sort: 'relevance' }));

    const ids = byRelease.rows.map((r) => r.oracle_id).sort();
    for (const result of [byName, byCmc, byRelevance]) {
      expect(result.total).toBe(3);
      expect(result.rows.map((r) => r.oracle_id).sort()).toEqual(ids);
    }
    const names = byName.rows.map((r) => r.name);
    expect(names).toEqual([...names].sort());
    const costs = byCmc.rows.map((r) => r.cmc);
    expect(costs).toEqual([...costs].sort((a, b) => a - b));
    // A search row holds what the grid shows, and nothing of how it was ranked or counted.
    expect(byRelevance.rows[0]).not.toHaveProperty('total');
    expect(byRelevance.rows[0]).not.toHaveProperty('relevance');
  });
});

/** The displayed-print columns of a search row. */
function displayedPrint(row: CardSearchRow | undefined) {
  return {
    set_code: row?.set_code,
    set_name: row?.set_name,
    collector_number: row?.collector_number,
    rarity: row?.rarity,
    eur: row?.eur,
  };
}

describe('searchCards — displayed print with a print-level filter', () => {
  it('shows the print of the edition filtered on, not the newest one', async () => {
    const { rows } = await searchCards(
      search({ query: TOKEN.image, sets: [EXPECTED_OLDER_PRINT.set_code] })
    );

    expect(rows).toHaveLength(1);
    expect(rows[0]?.image_url).toBe(EXPECTED_OLDER_IMAGE);
    expect(displayedPrint(rows[0])).toEqual(EXPECTED_OLDER_PRINT);
  });

  it('shows the newest print among several editions filtered on', async () => {
    const { rows } = await searchCards(
      search({
        query: TOKEN.image,
        sets: [EXPECTED_OLDER_PRINT.set_code, EXPECTED_NEWEST_PRINT.set_code],
      })
    );

    expect(rows[0]?.image_url).toBe(EXPECTED_NEWEST_IMAGE);
    expect(displayedPrint(rows[0])).toEqual(EXPECTED_NEWEST_PRINT);
  });

  it('shows the print of the rarity filtered on', async () => {
    const { rows } = await searchCards(
      search({ query: TOKEN.image, rarities: [EXPECTED_OLDER_PRINT.rarity] })
    );

    expect(rows[0]?.image_url).toBe(EXPECTED_OLDER_IMAGE);
    expect(displayedPrint(rows[0])).toEqual(EXPECTED_OLDER_PRINT);
  });

  it('shows the print that has the finish filtered on', async () => {
    // Only the older print is foil.
    const { rows } = await searchCards(search({ query: TOKEN.image, finishes: ['foil'] }));

    expect(displayedPrint(rows[0])).toEqual(EXPECTED_OLDER_PRINT);
  });

  it('shows the one print that meets two print-level filters together', async () => {
    const { rows, total } = await searchCards(
      search({
        query: TOKEN.image,
        sets: [EXPECTED_OLDER_PRINT.set_code],
        rarities: [EXPECTED_OLDER_PRINT.rarity],
        finishes: ['foil'],
      })
    );

    expect(total).toBe(1);
    expect(displayedPrint(rows[0])).toEqual(EXPECTED_OLDER_PRINT);
  });

  it('keeps the newest print when the filter is on another criterion', async () => {
    const { rows } = await searchCards(search({ query: TOKEN.image, colors: ['G'] }));

    expect(displayedPrint(rows[0])).toEqual(EXPECTED_NEWEST_PRINT);
  });
});

describe('searchCards — two print-level filters need one print that meets both', () => {
  // The image card is in both editions and has both rarities, each on a different print.
  it('drops a card whose edition and rarity come from two different prints', async () => {
    const { rows, total } = await searchCards(
      search({
        query: TOKEN.image,
        sets: [EXPECTED_NEWEST_PRINT.set_code],
        rarities: [EXPECTED_OLDER_PRINT.rarity],
      })
    );

    expect(rows).toEqual([]);
    expect(total).toBe(0);
  });

  it('drops a card whose rarity and finish come from two different prints', async () => {
    // Only the older, common print is foil.
    const { total } = await searchCards(
      search({ query: TOKEN.image, rarities: [EXPECTED_NEWEST_PRINT.rarity], finishes: ['foil'] })
    );

    expect(total).toBe(0);
  });

  it('keeps it when one of several values of each filter is met by the same print', async () => {
    const { total } = await searchCards(
      search({
        query: TOKEN.image,
        sets: [EXPECTED_NEWEST_PRINT.set_code, 'zzz'],
        rarities: [EXPECTED_OLDER_PRINT.rarity, EXPECTED_NEWEST_PRINT.rarity],
      })
    );

    expect(total).toBe(1);
  });
});

describe('searchCards — newest-print projection (LATERAL join)', () => {
  it('projects the most recently released print: image, set, rarity and EUR price', async () => {
    const { rows } = await searchCards(search({ query: TOKEN.image }));

    expect(rows).toHaveLength(1);
    const row = rows[0];
    expect(row?.image_url).toBe(EXPECTED_NEWEST_IMAGE);
    expect(row?.print_id).toEqual(expect.any(String));
    expect(displayedPrint(row)).toEqual(EXPECTED_NEWEST_PRINT);
  });
});

import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@decksmith/db', () => import('../../__mocks__/db.js'));

import { prisma } from '@decksmith/db';

import {
  autocompleteCards,
  getCardPrints,
  getCardWithPrints,
  resolveSort,
  searchCards,
} from './card-service.js';

// ---------------------------------------------------------------------------
// Factory
// ---------------------------------------------------------------------------

function buildPrismaCard(overrides?: Record<string, unknown>) {
  return {
    oracleId: 'oracle-123',
    name: 'Lightning Bolt',
    manaCost: '{R}',
    typeLine: 'Instant',
    oracleText: 'Lightning Bolt deals 3 damage to any target.',
    cmc: 1,
    colors: ['R'],
    colorIdentity: ['R'],
    layout: 'normal',
    legalities: {},
    rarities: ['common'],
    finishes: ['nonfoil'],
    sets: ['lea'],
    prints: [],
    faces: [],
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// Setup
// ---------------------------------------------------------------------------

beforeEach(() => {
  vi.resetAllMocks();
});

// ---------------------------------------------------------------------------
// getCardWithPrints
// ---------------------------------------------------------------------------

describe('getCardWithPrints', () => {
  it('returns the card with its prints and faces when found', async () => {
    const card = buildPrismaCard({ prints: [{ id: 'p1' }], faces: [{ faceIndex: 0 }] });
    vi.mocked(prisma.card.findUnique).mockResolvedValue(card as never);

    const result = await getCardWithPrints('oracle-123');

    expect(result.oracleId).toBe('oracle-123');
    expect(result.prints).toHaveLength(1);
    expect(result.faces).toHaveLength(1);
  });

  it('throws CARD_NOT_FOUND when no card has the oracle ID', async () => {
    vi.mocked(prisma.card.findUnique).mockResolvedValue(null);

    await expect(getCardWithPrints('missing')).rejects.toMatchObject({ code: 'CARD_NOT_FOUND' });
  });

  it('requests prints newest-first and faces in reading order', async () => {
    vi.mocked(prisma.card.findUnique).mockResolvedValue(buildPrismaCard() as never);

    await getCardWithPrints('oracle-123');

    expect(prisma.card.findUnique).toHaveBeenCalledWith({
      where: { oracleId: 'oracle-123' },
      include: {
        prints: { orderBy: { releasedAt: { sort: 'desc', nulls: 'last' } } },
        faces: { orderBy: { faceIndex: 'asc' } },
      },
    });
  });
});

// ---------------------------------------------------------------------------
// getCardPrints
// ---------------------------------------------------------------------------

describe('getCardPrints', () => {
  it('returns the prints when the card has any', async () => {
    vi.mocked(prisma.cardPrint.findMany).mockResolvedValue([{ id: 'p1' }, { id: 'p2' }] as never);

    const result = await getCardPrints('oracle-123', 'date');

    expect(result).toHaveLength(2);
  });

  it('throws CARD_NOT_FOUND when the card has no prints (i.e. does not exist)', async () => {
    vi.mocked(prisma.cardPrint.findMany).mockResolvedValue([] as never);

    await expect(getCardPrints('missing', 'date')).rejects.toMatchObject({
      code: 'CARD_NOT_FOUND',
    });
  });

  it('orders by release date (newest first) for sort=date', async () => {
    vi.mocked(prisma.cardPrint.findMany).mockResolvedValue([{ id: 'p1' }] as never);

    await getCardPrints('oracle-123', 'date');

    expect(prisma.cardPrint.findMany).toHaveBeenCalledWith({
      where: { oracleId: 'oracle-123' },
      orderBy: { releasedAt: { sort: 'desc', nulls: 'last' } },
    });
  });

  it('orders by set name for sort=name', async () => {
    vi.mocked(prisma.cardPrint.findMany).mockResolvedValue([{ id: 'p1' }] as never);

    await getCardPrints('oracle-123', 'name');

    expect(prisma.cardPrint.findMany).toHaveBeenCalledWith({
      where: { oracleId: 'oracle-123' },
      orderBy: { setName: { sort: 'asc', nulls: 'last' } },
    });
  });
});

// ---------------------------------------------------------------------------
// autocompleteCards
// ---------------------------------------------------------------------------

describe('autocompleteCards', () => {
  it('returns the rows matched by the query', async () => {
    const rows = [
      {
        oracle_id: 'o1',
        name: 'Lightning Bolt',
        mana_cost: '{R}',
        type_line: 'Instant',
        colors: ['R'],
        cmc: 1,
      },
    ];
    vi.mocked(prisma.$queryRaw).mockResolvedValue(rows);

    const result = await autocompleteCards('bolt');

    expect(result).toEqual(rows);
    expect(prisma.$queryRaw).toHaveBeenCalledOnce();
  });

  it('returns an empty list when nothing matches', async () => {
    vi.mocked(prisma.$queryRaw).mockResolvedValue([] as never);

    expect(await autocompleteCards('zzzzz')).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// resolveSort
// ---------------------------------------------------------------------------

describe('resolveSort', () => {
  // Expected values are literals on purpose: a test pins the observable contract,
  // so it should fail if an enum value ever changes.
  it('keeps an explicitly requested sort, regardless of query presence', () => {
    expect(resolveSort('cmc', true)).toBe('cmc');
    expect(resolveSort('cmc', false)).toBe('cmc');
  });

  it('defaults to relevance when there is a query and no explicit sort', () => {
    expect(resolveSort(undefined, true)).toBe('relevance');
  });

  it('defaults to released (newest-first) when there is no query and no explicit sort', () => {
    expect(resolveSort(undefined, false)).toBe('released');
  });
});

// ---------------------------------------------------------------------------
// searchCards
// ---------------------------------------------------------------------------

describe('searchCards', () => {
  it('returns the page rows and the total count, from one statement', async () => {
    const rows = [
      {
        oracle_id: 'o1',
        name: 'Lightning Bolt',
        mana_cost: '{R}',
        type_line: 'Instant',
        colors: ['R'],
        cmc: 1,
        image_url: 'https://img/bolt.png',
      },
    ];
    // Each row of the page carries the total of the matches.
    vi.mocked(prisma.$queryRaw).mockResolvedValueOnce(rows.map((row) => ({ ...row, total: 128n })));

    const result = await searchCards({ page: 1, limit: 20 });

    expect(result.rows).toEqual(rows);
    expect(result.total).toBe(128);
    expect(prisma.$queryRaw).toHaveBeenCalledOnce();
  });

  it('reports zero, without counting, when the first page is empty', async () => {
    vi.mocked(prisma.$queryRaw).mockResolvedValueOnce([]);

    const result = await searchCards({ page: 1, limit: 20, colors: ['G'] });

    expect(result).toEqual({ rows: [], total: 0 });
    expect(prisma.$queryRaw).toHaveBeenCalledOnce();
  });

  it('counts the matches when the page is past the last one', async () => {
    vi.mocked(prisma.$queryRaw)
      .mockResolvedValueOnce([]) // no row to carry the total
      .mockResolvedValueOnce([{ count: 41n }] as never);

    const result = await searchCards({ page: 4, limit: 20, colors: ['G'] });

    expect(result).toEqual({ rows: [], total: 41 });
    expect(prisma.$queryRaw).toHaveBeenCalledTimes(2);
  });

  it('computes the matching cards first when there is a filter, never without one', async () => {
    vi.mocked(prisma.$queryRaw).mockResolvedValue([]);

    await searchCards({ page: 1, limit: 20, sets: ['ice'] });
    await searchCards({ page: 1, limit: 20 });

    const [filtered, unfiltered] = vi
      .mocked(prisma.$queryRaw)
      .mock.calls.map((call) => JSON.stringify(call));
    expect(filtered).toContain('"MATERIALIZED"');
    expect(unfiltered).toContain('"NOT MATERIALIZED"');
  });

  it('counts the matches of a filter, and reads the stored catalog total without one', async () => {
    vi.mocked(prisma.$queryRaw).mockResolvedValue([]);

    await searchCards({ page: 1, limit: 20, sets: ['ice'] });
    await searchCards({ page: 1, limit: 20 });

    const [filtered, unfiltered] = vi
      .mocked(prisma.$queryRaw)
      .mock.calls.map((call) => JSON.stringify(call));
    expect(filtered).toContain('COUNT(*) FROM matched');
    expect(filtered).not.toContain('card_catalog_totals');
    expect(unfiltered).toContain('card_catalog_totals');
    expect(unfiltered).not.toContain('COUNT(*)');
  });

  it('reads the stored catalog total on a page past the last one, with no filter', async () => {
    vi.mocked(prisma.$queryRaw)
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([{ count: 35_289 }] as never);

    const result = await searchCards({ page: 9999, limit: 20 });

    expect(result).toEqual({ rows: [], total: 35_289 });
    expect(JSON.stringify(vi.mocked(prisma.$queryRaw).mock.calls[1])).toContain(
      'card_catalog_totals'
    );
  });

  it('combines keywords with `&&` (overlap) by default (OR)', async () => {
    vi.mocked(prisma.$queryRaw).mockResolvedValueOnce([]);

    await searchCards({ page: 1, limit: 20, keywords: ['Flying', 'Trample'], keywordsOp: 'or' });

    // The data query is the first $queryRaw call; the built WHERE is serialized into it.
    const dataQuery = JSON.stringify(vi.mocked(prisma.$queryRaw).mock.calls[0]);
    expect(dataQuery).toContain('keywords && ');
    expect(dataQuery).not.toContain('keywords @> ');
  });

  it('puts a print of a filtered edition first when picking the displayed print', async () => {
    vi.mocked(prisma.$queryRaw).mockResolvedValueOnce([]);

    await searchCards({ page: 1, limit: 20, sets: ['lrw'] });

    const dataQuery = JSON.stringify(vi.mocked(prisma.$queryRaw).mock.calls[0]);
    expect(dataQuery).toContain('p.set_code = ANY(');
    expect(dataQuery).toContain(') IS TRUE DESC');
    // One print-level filter is exact on the card's own list: no print is looked for.
    expect(dataQuery).not.toContain('EXISTS (SELECT 1 FROM card_prints p');
  });

  it('asks for one print that meets two print-level filters together', async () => {
    vi.mocked(prisma.$queryRaw).mockResolvedValueOnce([]);

    await searchCards({ page: 1, limit: 20, sets: ['lrw'], rarities: ['rare'] });

    const query = JSON.stringify(vi.mocked(prisma.$queryRaw).mock.calls[0]);
    expect(query).toContain(
      'EXISTS (SELECT 1 FROM card_prints p WHERE p.oracle_id = c.oracle_id AND '
    );
    expect(query).toContain('p.set_code = ANY(');
    expect(query).toContain('p.rarity = ANY(');
  });

  it('picks the newest print when no print-level filter is active', async () => {
    vi.mocked(prisma.$queryRaw).mockResolvedValueOnce([]);

    await searchCards({ page: 1, limit: 20, sets: [], colors: ['G'] });

    const dataQuery = JSON.stringify(vi.mocked(prisma.$queryRaw).mock.calls[0]);
    expect(dataQuery).not.toContain('p.set_code = ANY(');
    expect(dataQuery).not.toContain('IS TRUE DESC');
    expect(dataQuery).toContain('p.released_at DESC NULLS LAST, p.id');
  });

  it('combines keywords with `@>` (contains all) when keywordsOp is AND', async () => {
    vi.mocked(prisma.$queryRaw).mockResolvedValueOnce([]);

    await searchCards({ page: 1, limit: 20, keywords: ['Flying', 'Trample'], keywordsOp: 'and' });

    const dataQuery = JSON.stringify(vi.mocked(prisma.$queryRaw).mock.calls[0]);
    expect(dataQuery).toContain('keywords @> ');
    expect(dataQuery).not.toContain('keywords && ');
  });
});

// listCardSets and listCardKeywords moved to card-filter-vocab.test.ts alongside their source.

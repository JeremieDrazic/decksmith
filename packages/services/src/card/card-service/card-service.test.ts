import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@decksmith/db', () => import('../../__mocks__/db.js'));

import { prisma } from '@decksmith/db';

import {
  autocompleteCards,
  getCardPrints,
  getCardWithPrints,
  listCardKeywords,
  listCardSets,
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
  it('returns the page rows and the total count (two queries)', async () => {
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
    vi.mocked(prisma.$queryRaw)
      .mockResolvedValueOnce(rows) // data query
      .mockResolvedValueOnce([{ count: 128n }] as never); // count query

    const result = await searchCards({ page: 1, limit: 20 });

    expect(result.rows).toEqual(rows);
    expect(result.total).toBe(128);
  });

  it('combines keywords with `&&` (overlap) by default (OR)', async () => {
    vi.mocked(prisma.$queryRaw)
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([{ count: 0n }] as never);

    await searchCards({ page: 1, limit: 20, keywords: ['Flying', 'Trample'], keywordsOp: 'or' });

    // The data query is the first $queryRaw call; the built WHERE is serialized into it.
    const dataQuery = JSON.stringify(vi.mocked(prisma.$queryRaw).mock.calls[0]);
    expect(dataQuery).toContain('keywords && ');
    expect(dataQuery).not.toContain('keywords @> ');
  });

  it('combines keywords with `@>` (contains all) when keywordsOp is AND', async () => {
    vi.mocked(prisma.$queryRaw)
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([{ count: 0n }] as never);

    await searchCards({ page: 1, limit: 20, keywords: ['Flying', 'Trample'], keywordsOp: 'and' });

    const dataQuery = JSON.stringify(vi.mocked(prisma.$queryRaw).mock.calls[0]);
    expect(dataQuery).toContain('keywords @> ');
    expect(dataQuery).not.toContain('keywords && ');
  });
});

// ---------------------------------------------------------------------------
// listCardSets
// ---------------------------------------------------------------------------

describe('listCardSets', () => {
  it('maps groups to { code, name } ordered newest-first, undated last', async () => {
    vi.mocked(prisma.cardPrint.groupBy).mockResolvedValue([
      { setCode: 'old', _max: { setName: 'Old Set', releasedAt: new Date('1993-08-05') } },
      { setCode: 'new', _max: { setName: 'New Set', releasedAt: new Date('2024-02-09') } },
      { setCode: 'undated', _max: { setName: 'Undated Set', releasedAt: null } },
    ] as never);

    const result = await listCardSets();

    expect(result).toEqual([
      { code: 'new', name: 'New Set' },
      { code: 'old', name: 'Old Set' },
      { code: 'undated', name: 'Undated Set' },
    ]);
  });

  it('falls back to the uppercased code when the set has no name', async () => {
    vi.mocked(prisma.cardPrint.groupBy).mockResolvedValue([
      { setCode: 'lea', _max: { setName: null, releasedAt: new Date('1993-08-05') } },
    ] as never);

    const result = await listCardSets();

    expect(result).toEqual([{ code: 'lea', name: 'LEA' }]);
  });

  it('breaks ties on identical release dates by code', async () => {
    const sameDay = new Date('2024-02-09');
    vi.mocked(prisma.cardPrint.groupBy).mockResolvedValue([
      { setCode: 'zzz', _max: { setName: 'Zzz', releasedAt: sameDay } },
      { setCode: 'aaa', _max: { setName: 'Aaa', releasedAt: sameDay } },
    ] as never);

    const result = await listCardSets();

    expect(result.map((set) => set.code)).toEqual(['aaa', 'zzz']);
  });

  it('returns an empty list when there are no prints', async () => {
    vi.mocked(prisma.cardPrint.groupBy).mockResolvedValue([] as never);

    const result = await listCardSets();

    expect(result).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// listCardKeywords
// ---------------------------------------------------------------------------

describe('listCardKeywords', () => {
  it('maps the unnested rows to a flat list of keyword values', async () => {
    vi.mocked(prisma.$queryRaw).mockResolvedValue([
      { keyword: 'Flying' },
      { keyword: 'Trample' },
    ] as never);

    const result = await listCardKeywords();

    expect(result).toEqual(['Flying', 'Trample']);
  });

  it('returns an empty list when no card has keywords', async () => {
    vi.mocked(prisma.$queryRaw).mockResolvedValue([] as never);

    const result = await listCardKeywords();

    expect(result).toEqual([]);
  });
});

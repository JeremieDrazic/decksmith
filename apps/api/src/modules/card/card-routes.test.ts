import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@decksmith/db', () => import('@/test-utils/mocks/db.js'));
vi.mock('@/config.js', () => import('@/test-utils/mocks/config.js'));

import { prisma } from '@decksmith/db';
import { asGuest } from '@/test-utils/inject.js';
import { createTestServer } from '@/test-utils/server.js';

// ---------------------------------------------------------------------------
// Fixtures — fully-valid DTO shapes, since the response serializer re-validates.
// ---------------------------------------------------------------------------

const CARD_ID = '11111111-1111-4111-8111-111111111111';
const PRINT_ID = '22222222-2222-4222-8222-222222222222';
const SCRYFALL_ID = '33333333-3333-4333-8333-333333333333';
const ILLUSTRATION_ID = '44444444-4444-4444-8444-444444444444';

const fullImages = {
  front: {
    small: 'https://cards.example/bolt-small.jpg',
    normal: 'https://cards.example/bolt-normal.jpg',
    large: 'https://cards.example/bolt-large.jpg',
    png: 'https://cards.example/bolt.png',
    artCrop: 'https://cards.example/bolt-art.jpg',
    borderCrop: 'https://cards.example/bolt-border.jpg',
  },
};

const fullPrices = { usd: '1.50', usdFoil: '3.00', eur: '1.20', eurFoil: '2.40' };

const prismaPrint = {
  id: PRINT_ID,
  scryfallId: SCRYFALL_ID,
  oracleId: CARD_ID,
  setCode: 'm11',
  setName: 'Magic 2011',
  collectorNumber: '146',
  illustrationId: ILLUSTRATION_ID,
  imageUris: fullImages,
  rarity: 'common',
  finishes: ['nonfoil', 'foil'],
  prices: fullPrices,
  pricesUpdatedAt: new Date('2026-01-02T03:04:05.000Z'),
  language: 'en',
  localizedName: null,
  localizedType: null,
  localizedText: null,
  releasedAt: new Date('2010-07-16T00:00:00.000Z'),
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  updatedAt: new Date('2026-01-01T00:00:00.000Z'),
};

const prismaCard = {
  oracleId: CARD_ID,
  name: 'Lightning Bolt',
  manaCost: '{R}',
  typeLine: 'Instant',
  oracleText: 'Lightning Bolt deals 3 damage to any target.',
  power: null,
  toughness: null,
  loyalty: null,
  defense: null,
  colors: ['R'],
  colorIdentity: ['R'],
  keywords: [],
  producedMana: [],
  cmc: 1,
  layout: 'normal',
  legalities: { commander: 'legal', vintage: 'restricted' },
  rarities: ['common'],
  finishes: ['nonfoil', 'foil'],
  sets: ['m11'],
  scryfallUri: 'https://scryfall.com/card/m11/146',
  firstReleasedAt: new Date('1993-08-05T00:00:00.000Z'),
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  updatedAt: new Date('2026-01-01T00:00:00.000Z'),
  prints: [prismaPrint],
  faces: [],
};

const searchRow = {
  oracle_id: CARD_ID,
  name: 'Lightning Bolt',
  mana_cost: '{R}',
  type_line: 'Instant',
  colors: ['R'],
  cmc: 1,
  image_url: 'https://cards.example/bolt-normal.jpg',
  print_id: PRINT_ID,
  set_code: 'm11',
  set_name: 'Magic 2011',
  collector_number: '146',
  rarity: 'common',
  eur: '1.20',
};

const getApp = createTestServer();

beforeEach(() => {
  vi.resetAllMocks();
});

// ---------------------------------------------------------------------------
// GET /cards/search
// ---------------------------------------------------------------------------

describe('GET /api/v1/cards/search', () => {
  it('returns 200 without authentication (public endpoint)', async () => {
    vi.mocked(prisma.$queryRaw)
      .mockResolvedValueOnce([searchRow] as never)
      .mockResolvedValueOnce([{ count: 1n }] as never);

    const res = await asGuest(getApp(), 'GET', '/api/v1/cards/search?query=bolt');

    expect(res.statusCode).toBe(200);
    expect(
      res.json<{ total: number; page: number; limit: number; data: unknown[] }>()
    ).toMatchObject({
      total: 1,
      page: 1,
      limit: 20,
    });
  });

  it('maps the rows to search-result DTOs inside the pagination envelope', async () => {
    vi.mocked(prisma.$queryRaw)
      .mockResolvedValueOnce([searchRow] as never)
      .mockResolvedValueOnce([{ count: 1n }] as never);

    const res = await asGuest(getApp(), 'GET', '/api/v1/cards/search?query=bolt');
    const body = res.json<{ data: { oracleId: string; imageUrl: string; print: unknown }[] }>();

    expect(body.data[0]).toMatchObject({
      oracleId: CARD_ID,
      name: 'Lightning Bolt',
      imageUrl: 'https://cards.example/bolt-normal.jpg',
      print: {
        id: PRINT_ID,
        setCode: 'm11',
        setName: 'Magic 2011',
        collectorNumber: '146',
        rarity: 'common',
        eur: '1.20',
      },
    });
  });

  it('returns 400 when cmcMin exceeds cmcMax', async () => {
    const res = await asGuest(getApp(), 'GET', '/api/v1/cards/search?cmcMin=5&cmcMax=2');
    expect(res.statusCode).toBe(400);
  });

  it('returns 400 on an unknown rarity value', async () => {
    const res = await asGuest(getApp(), 'GET', '/api/v1/cards/search?rarities=legendary');
    expect(res.statusCode).toBe(400);
  });
});

// ---------------------------------------------------------------------------
// GET /cards/autocomplete
// ---------------------------------------------------------------------------

describe('GET /api/v1/cards/autocomplete', () => {
  it('returns 200 with a flat array (no pagination envelope)', async () => {
    vi.mocked(prisma.$queryRaw).mockResolvedValue([
      {
        oracle_id: CARD_ID,
        name: 'Lightning Bolt',
        mana_cost: '{R}',
        type_line: 'Instant',
        colors: ['R'],
        cmc: 1,
      },
    ] as never);

    const res = await asGuest(getApp(), 'GET', '/api/v1/cards/autocomplete?query=bol');
    const body = res.json<{ oracleId: string; imageUrl: string | null }[]>();

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(body)).toBe(true);
    expect(body[0]).toMatchObject({ oracleId: CARD_ID, imageUrl: null });
  });

  it('returns 400 when the query is shorter than 3 characters', async () => {
    const res = await asGuest(getApp(), 'GET', '/api/v1/cards/autocomplete?query=bo');
    expect(res.statusCode).toBe(400);
  });
});

// ---------------------------------------------------------------------------
// GET /cards/:oracleId
// ---------------------------------------------------------------------------

describe('GET /api/v1/cards/:oracleId', () => {
  it('returns 200 with the card and its prints', async () => {
    vi.mocked(prisma.card.findUnique).mockResolvedValue(prismaCard);

    const res = await asGuest(getApp(), 'GET', `/api/v1/cards/${CARD_ID}`);
    const body = res.json<{ oracleId: string; prints: { setCode: string }[] }>();

    expect(res.statusCode).toBe(200);
    expect(body.oracleId).toBe(CARD_ID);
    expect(body.prints[0]?.setCode).toBe('m11');
  });

  it('returns 404 CARD_NOT_FOUND when the card does not exist', async () => {
    vi.mocked(prisma.card.findUnique).mockResolvedValue(null);

    const res = await asGuest(getApp(), 'GET', `/api/v1/cards/${CARD_ID}`);

    expect(res.statusCode).toBe(404);
    expect(res.json<{ code: string }>().code).toBe('CARD_NOT_FOUND');
  });

  it('returns 400 when the oracle id is not a UUID', async () => {
    const res = await asGuest(getApp(), 'GET', '/api/v1/cards/not-a-uuid');
    expect(res.statusCode).toBe(400);
  });
});

// ---------------------------------------------------------------------------
// GET /cards/:oracleId/prints
// ---------------------------------------------------------------------------

describe('GET /api/v1/cards/:oracleId/prints', () => {
  it('returns 200 with the list of prints', async () => {
    vi.mocked(prisma.cardPrint.findMany).mockResolvedValue([prismaPrint] as never);

    const res = await asGuest(getApp(), 'GET', `/api/v1/cards/${CARD_ID}/prints`);
    const body = res.json<{ setCode: string }[]>();

    expect(res.statusCode).toBe(200);
    expect(body[0]?.setCode).toBe('m11');
  });

  it('returns 404 CARD_NOT_FOUND when the card has no prints', async () => {
    vi.mocked(prisma.cardPrint.findMany).mockResolvedValue([] as never);

    const res = await asGuest(getApp(), 'GET', `/api/v1/cards/${CARD_ID}/prints`);

    expect(res.statusCode).toBe(404);
    expect(res.json<{ code: string }>().code).toBe('CARD_NOT_FOUND');
  });
});

describe('GET /api/v1/cards/sets', () => {
  it('returns 200 with each set detailed from the sets table, newest-first', async () => {
    vi.mocked(prisma.cardPrint.groupBy).mockResolvedValue([
      {
        setCode: 'lea',
        _max: { setName: 'Limited Edition Alpha', releasedAt: new Date('1993-08-05') },
      },
      { setCode: 'm11', _max: { setName: 'Magic 2011', releasedAt: new Date('2010-07-16') } },
    ] as never);
    vi.mocked(prisma.mtgSet.findMany).mockResolvedValue([
      {
        code: 'm11',
        name: 'Magic 2011',
        setType: 'core',
        parentSetCode: null,
        releasedAt: new Date('2010-07-16'),
        iconSourceUri: 'https://svgs.scryfall.io/sets/m11.svg?1727668800',
      },
    ] as never);

    const res = await asGuest(getApp(), 'GET', '/api/v1/cards/sets');

    expect(res.statusCode).toBe(200);
    expect(res.headers['cache-control']).toBe('no-cache');
    expect(res.headers.etag).toMatch(/^"[\w-]+"$/);
    expect(res.json()).toEqual([
      {
        code: 'm11',
        name: 'Magic 2011',
        setType: 'core',
        parentCode: null,
        releasedAt: '2010-07-16',
        symbolVersion: expect.stringMatching(/^[0-9a-f]{12}$/) as string,
      },
      {
        code: 'lea',
        name: 'Limited Edition Alpha',
        setType: null,
        parentCode: null,
        releasedAt: '1993-08-05',
        symbolVersion: null,
      },
    ]);
  });

  it('answers 304 with no body to a client that holds the current list', async () => {
    vi.mocked(prisma.cardPrint.groupBy).mockResolvedValue([
      { setCode: 'm11', _max: { setName: 'Magic 2011', releasedAt: new Date('2010-07-16') } },
    ] as never);
    vi.mocked(prisma.mtgSet.findMany).mockResolvedValue([] as never);
    const url = '/api/v1/cards/sets';
    const first = await asGuest(getApp(), 'GET', url);
    const etag = String(first.headers.etag);

    const same = await getApp().inject({ method: 'GET', url, headers: { 'if-none-match': etag } });

    expect(same.statusCode).toBe(304);
    expect(same.body).toBe('');
    expect(same.headers.etag).toBe(etag);
    expect(same.headers['cache-control']).toBe('no-cache');
  });

  it('sends the list again when it changed since the client cached it', async () => {
    vi.mocked(prisma.mtgSet.findMany).mockResolvedValue([] as never);
    vi.mocked(prisma.cardPrint.groupBy).mockResolvedValueOnce([
      { setCode: 'm11', _max: { setName: 'Magic 2011', releasedAt: new Date('2010-07-16') } },
    ] as never);
    const url = '/api/v1/cards/sets';
    const first = await asGuest(getApp(), 'GET', url);
    vi.mocked(prisma.cardPrint.groupBy).mockResolvedValueOnce([
      { setCode: 'm12', _max: { setName: 'Magic 2012', releasedAt: new Date('2011-07-15') } },
    ] as never);

    const changed = await getApp().inject({
      method: 'GET',
      url,
      headers: { 'if-none-match': String(first.headers.etag) },
    });

    expect(changed.statusCode).toBe(200);
    expect(changed.headers.etag).not.toBe(first.headers.etag);
    expect(changed.json<{ code: string }[]>().map((set) => set.code)).toEqual(['m12']);
  });

  it('returns 200 with an empty list when there are no prints', async () => {
    vi.mocked(prisma.cardPrint.groupBy).mockResolvedValue([] as never);
    vi.mocked(prisma.mtgSet.findMany).mockResolvedValue([] as never);

    const res = await asGuest(getApp(), 'GET', '/api/v1/cards/sets');

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual([]);
  });
});

describe('GET /api/v1/cards/sets/:code/symbol.svg', () => {
  const SOURCE = 'https://svgs.scryfall.io/sets/dsk.svg?1727668800';
  const SYMBOL_URL = '/api/v1/cards/sets/dsk/symbol.svg';
  const symbolRow = {
    iconViewBox: '0 0 32 32',
    iconPaths: [{ d: 'M0 0h32v32z', evenOdd: true }],
    iconSourceUri: SOURCE,
  };

  /** The version the sets list gives for the set whose symbol comes from `SOURCE`. */
  async function currentVersion(): Promise<string> {
    vi.mocked(prisma.cardPrint.groupBy).mockResolvedValue([
      { setCode: 'dsk', _max: { setName: 'Duskmourn', releasedAt: null } },
    ] as never);
    vi.mocked(prisma.mtgSet.findMany).mockResolvedValue([
      { code: 'dsk', name: 'Duskmourn', iconSourceUri: SOURCE },
    ] as never);
    const list = await asGuest(getApp(), 'GET', '/api/v1/cards/sets');
    const [set] = list.json<{ symbolVersion: string }[]>();
    return set?.symbolVersion ?? '';
  }

  it('serves the symbol as an SVG, kept for ever when asked with the version of the list', async () => {
    const version = await currentVersion();
    vi.mocked(prisma.mtgSet.findUnique).mockResolvedValue(symbolRow as never);

    const response = await asGuest(getApp(), 'GET', `${SYMBOL_URL}?v=${version}`);

    expect(response.statusCode).toBe(200);
    expect(response.headers['content-type']).toBe('image/svg+xml; charset=utf-8');
    expect(response.headers['cache-control']).toBe('public, max-age=31536000, immutable');
    expect(response.headers['x-content-type-options']).toBe('nosniff');
    expect(response.headers['content-security-policy']).toContain("default-src 'none'");
    expect(response.body).toBe(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">' +
        '<path d="M0 0h32v32z" fill-rule="evenodd"/></svg>'
    );
    expect(prisma.mtgSet.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({ where: { code: 'dsk' } })
    );
  });

  it('serves it without keeping it when the version is absent or is not the current one', async () => {
    vi.mocked(prisma.mtgSet.findUnique).mockResolvedValue(symbolRow as never);

    const bare = await asGuest(getApp(), 'GET', SYMBOL_URL);
    const older = await asGuest(getApp(), 'GET', `${SYMBOL_URL}?v=000000000000`);

    expect(bare.statusCode).toBe(200);
    expect(bare.headers['cache-control']).toBe('no-cache');
    expect(older.statusCode).toBe(200);
    expect(older.headers['cache-control']).toBe('no-cache');
  });

  it('returns 404 SET_SYMBOL_NOT_FOUND for an unknown set, and for a set without a symbol', async () => {
    vi.mocked(prisma.mtgSet.findUnique).mockResolvedValue(null);
    const unknown = await asGuest(getApp(), 'GET', SYMBOL_URL);
    vi.mocked(prisma.mtgSet.findUnique).mockResolvedValue({
      iconViewBox: null,
      iconPaths: [],
      iconSourceUri: null,
    } as never);
    const bare = await asGuest(getApp(), 'GET', SYMBOL_URL);

    expect(unknown.statusCode).toBe(404);
    expect(unknown.json()).toMatchObject({ code: 'SET_SYMBOL_NOT_FOUND' });
    expect(unknown.headers['cache-control']).toBeUndefined();
    expect(bare.statusCode).toBe(404);
  });

  it('rejects a code that is not a set code, without reading the database', async () => {
    const response = await asGuest(getApp(), 'GET', '/api/v1/cards/sets/DSK%2F..%2Fx/symbol.svg');

    expect(response.statusCode).toBe(400);
    expect(prisma.mtgSet.findUnique).not.toHaveBeenCalled();
  });

  it('counts the symbols apart from the other routes', async () => {
    vi.mocked(prisma.mtgSet.findUnique).mockResolvedValue(symbolRow as never);
    vi.mocked(prisma.$queryRaw).mockResolvedValue([] as never);

    const before = await asGuest(getApp(), 'GET', '/api/v1/cards/keywords');
    const symbol = await asGuest(getApp(), 'GET', SYMBOL_URL);
    const after = await asGuest(getApp(), 'GET', '/api/v1/cards/keywords');

    expect(symbol.headers['x-ratelimit-limit']).toBe('1200');
    expect(before.headers['x-ratelimit-limit']).toBe('100');
    expect(Number(after.headers['x-ratelimit-remaining'])).toBe(
      Number(before.headers['x-ratelimit-remaining']) - 1
    );
  });
});

describe('GET /api/v1/cards/keywords', () => {
  it('returns 200 with the flat keyword list, to revalidate before each use', async () => {
    vi.mocked(prisma.$queryRaw).mockResolvedValue([
      { keyword: 'Flying' },
      { keyword: 'Trample' },
    ] as never);

    const res = await asGuest(getApp(), 'GET', '/api/v1/cards/keywords');

    expect(res.statusCode).toBe(200);
    expect(res.headers['cache-control']).toBe('no-cache');
    expect(res.json()).toEqual(['Flying', 'Trample']);

    const same = await getApp().inject({
      method: 'GET',
      url: '/api/v1/cards/keywords',
      headers: { 'if-none-match': String(res.headers.etag) },
    });

    expect(same.statusCode).toBe(304);
    expect(same.body).toBe('');
  });
});

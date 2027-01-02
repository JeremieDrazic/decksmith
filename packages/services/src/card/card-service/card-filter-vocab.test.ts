import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@decksmith/db', () => import('../../__mocks__/db.js'));

import { prisma } from '@decksmith/db';

import { listCardKeywords, listCardSets } from './card-filter-vocab.js';

beforeEach(() => {
  vi.resetAllMocks();
});

// ---------------------------------------------------------------------------
// listCardSets
// ---------------------------------------------------------------------------

describe('listCardSets', () => {
  const DSK_ROW = {
    code: 'dsk',
    name: 'Duskmourn: House of Horror',
    setType: 'expansion',
    parentSetCode: null,
    releasedAt: new Date('2024-09-27'),
    iconSourceUri: 'https://svgs.scryfall.io/sets/dsk.svg?1727668800',
  };
  /** A short lowercase hex token. */
  const VERSION = /^[0-9a-f]{12}$/;

  it('details each printed set from the sets table', async () => {
    vi.mocked(prisma.$queryRaw).mockResolvedValue([
      { set_code: 'dsk', set_name: 'Duskmourn', released_at: new Date('2024-09-20') },
      { set_code: 'pdsk', set_name: 'Duskmourn Promos', released_at: null },
    ] as never);
    vi.mocked(prisma.mtgSet.findMany).mockResolvedValue([
      DSK_ROW,
      {
        ...DSK_ROW,
        code: 'pdsk',
        name: 'Duskmourn: House of Horror Promos',
        setType: 'promo',
        parentSetCode: 'dsk',
      },
    ] as never);

    const result = await listCardSets();

    // The symbols' path data is never read for the list.
    expect(prisma.mtgSet.findMany).toHaveBeenCalledWith({
      where: { code: { in: ['dsk', 'pdsk'] } },
      select: {
        code: true,
        name: true,
        setType: true,
        parentSetCode: true,
        releasedAt: true,
        iconSourceUri: true,
      },
    });
    expect(result).toEqual([
      {
        code: 'dsk',
        name: 'Duskmourn: House of Horror',
        setType: 'expansion',
        parentCode: null,
        releasedAt: new Date('2024-09-27'),
        symbolVersion: expect.stringMatching(VERSION) as string,
      },
      {
        code: 'pdsk',
        name: 'Duskmourn: House of Horror Promos',
        setType: 'promo',
        parentCode: 'dsk',
        releasedAt: new Date('2024-09-27'),
        symbolVersion: expect.stringMatching(VERSION) as string,
      },
    ]);
  });

  it('keeps a printed set the sets sync has not recorded, named from its prints', async () => {
    vi.mocked(prisma.$queryRaw).mockResolvedValue([
      { set_code: 'new', set_name: 'New Set', released_at: new Date('2024-02-09') },
      { set_code: 'lea', set_name: null, released_at: new Date('1993-08-05') },
    ] as never);
    vi.mocked(prisma.mtgSet.findMany).mockResolvedValue([] as never);

    const result = await listCardSets();

    expect(result).toEqual([
      {
        code: 'new',
        name: 'New Set',
        setType: null,
        parentCode: null,
        releasedAt: new Date('2024-02-09'),
        symbolVersion: null,
      },
      {
        code: 'lea',
        name: 'LEA',
        setType: null,
        parentCode: null,
        releasedAt: new Date('1993-08-05'),
        symbolVersion: null,
      },
    ]);
  });

  it('versions a symbol by its source address, and gives none to a set without one', async () => {
    vi.mocked(prisma.$queryRaw).mockResolvedValue([
      { set_code: 'dsk', set_name: null, released_at: null },
      { set_code: 'pdsk', set_name: null, released_at: null },
      { set_code: 'fdn', set_name: null, released_at: null },
      { set_code: 'lea', set_name: null, released_at: null },
      { set_code: 'leb', set_name: null, released_at: null },
    ] as never);
    vi.mocked(prisma.mtgSet.findMany).mockResolvedValue([
      DSK_ROW,
      // A child set shares its parent's symbol: same address, same version.
      { ...DSK_ROW, code: 'pdsk' },
      // The same file, changed at the source: another version.
      {
        ...DSK_ROW,
        code: 'fdn',
        iconSourceUri: 'https://svgs.scryfall.io/sets/dsk.svg?1730000000',
      },
      { ...DSK_ROW, code: 'lea', iconSourceUri: null },
      { ...DSK_ROW, code: 'leb', iconSourceUri: '' },
    ] as never);

    const sets = await listCardSets();
    const versions = new Map(sets.map((set) => [set.code, set.symbolVersion]));

    expect(versions.get('dsk')).toMatch(VERSION);
    expect(versions.get('pdsk')).toBe(versions.get('dsk'));
    expect(versions.get('fdn')).not.toBe(versions.get('dsk'));
    expect(versions.get('lea')).toBeNull();
    expect(versions.get('leb')).toBeNull();
  });

  it('falls back past blank values from the sets table', async () => {
    vi.mocked(prisma.$queryRaw).mockResolvedValue([
      { set_code: 'dsk', set_name: 'Duskmourn', released_at: null },
    ] as never);
    vi.mocked(prisma.mtgSet.findMany).mockResolvedValue([
      { ...DSK_ROW, name: '', setType: '', parentSetCode: '' },
    ] as never);

    const [set] = await listCardSets();

    expect(set).toMatchObject({ name: 'Duskmourn', setType: null, parentCode: null });
  });

  it('sorts by the set release date over its latest print date', async () => {
    vi.mocked(prisma.$queryRaw).mockResolvedValue([
      { set_code: 'dsk', set_name: null, released_at: new Date('2025-06-01') },
      { set_code: 'fdn', set_name: null, released_at: new Date('2024-11-15') },
    ] as never);
    vi.mocked(prisma.mtgSet.findMany).mockResolvedValue([DSK_ROW] as never);

    const result = await listCardSets();

    expect(result.map((set) => set.code)).toEqual(['fdn', 'dsk']);
    expect(result[1]?.releasedAt).toEqual(new Date('2024-09-27'));
  });

  it('orders newest-first, undated last, ties by code', async () => {
    const sameDay = new Date('2024-02-09');
    vi.mocked(prisma.$queryRaw).mockResolvedValue([
      { set_code: 'undated', set_name: 'Undated', released_at: null },
      { set_code: 'zzz', set_name: 'Zzz', released_at: sameDay },
      { set_code: 'old', set_name: 'Old', released_at: new Date('1993-08-05') },
      { set_code: 'aaa', set_name: 'Aaa', released_at: sameDay },
    ] as never);
    vi.mocked(prisma.mtgSet.findMany).mockResolvedValue([] as never);

    const result = await listCardSets();

    expect(result.map((set) => set.code)).toEqual(['aaa', 'zzz', 'old', 'undated']);
  });

  it('returns an empty list when there are no prints', async () => {
    vi.mocked(prisma.$queryRaw).mockResolvedValue([] as never);
    vi.mocked(prisma.mtgSet.findMany).mockResolvedValue([] as never);

    expect(await listCardSets()).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// listCardKeywords
// ---------------------------------------------------------------------------

describe('listCardKeywords', () => {
  it('reads the precomputed counts, with the floor as a bound value', async () => {
    vi.mocked(prisma.$queryRaw).mockResolvedValue([] as never);

    await listCardKeywords();

    const query = JSON.stringify(vi.mocked(prisma.$queryRaw).mock.calls[0]);
    expect(query).toContain('FROM card_keyword_counts');
    expect(query).toContain('WHERE card_count >= ');
    expect(vi.mocked(prisma.$queryRaw).mock.calls[0]?.slice(1)).toEqual([5]);
  });

  it('maps the rows to a flat list of keyword values', async () => {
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

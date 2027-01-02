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
  /** What the `sets` reference table says of Duskmourn, as the view carries it. */
  const DSK_REFERENCE = {
    reference_name: 'Duskmourn: House of Horror',
    set_type: 'expansion',
    parent_set_code: null,
    reference_released_at: new Date('2024-09-27'),
    icon_source_uri: 'https://svgs.scryfall.io/sets/dsk.svg?1727668800',
  };
  /** An edition the `sets` table does not know: every reference column is NULL. */
  const UNKNOWN = {
    reference_name: null,
    set_type: null,
    parent_set_code: null,
    reference_released_at: null,
    icon_source_uri: null,
  };
  /** A short lowercase hex token. */
  const VERSION = /^[0-9a-f]{12}$/;

  it('details each printed set from the reference columns, in one query', async () => {
    vi.mocked(prisma.$queryRaw).mockResolvedValue([
      {
        set_code: 'dsk',
        set_name: 'Duskmourn',
        released_at: new Date('2024-09-20'),
        ...DSK_REFERENCE,
      },
      {
        set_code: 'pdsk',
        set_name: 'Duskmourn Promos',
        released_at: null,
        ...DSK_REFERENCE,
        reference_name: 'Duskmourn: House of Horror Promos',
        set_type: 'promo',
        parent_set_code: 'dsk',
      },
    ] as never);

    const result = await listCardSets();

    // One statement on the precomputed view. The `sets` table, with the symbols' path data, is
    // not read.
    expect(prisma.$queryRaw).toHaveBeenCalledOnce();
    expect(JSON.stringify(vi.mocked(prisma.$queryRaw).mock.calls[0])).toContain(
      'FROM card_print_sets'
    );
    expect(prisma.mtgSet.findMany).not.toHaveBeenCalled();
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
      { set_code: 'new', set_name: 'New Set', released_at: new Date('2024-02-09'), ...UNKNOWN },
      { set_code: 'lea', set_name: null, released_at: new Date('1993-08-05'), ...UNKNOWN },
    ] as never);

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
    const printed = { set_name: null, released_at: null, ...DSK_REFERENCE };
    vi.mocked(prisma.$queryRaw).mockResolvedValue([
      { ...printed, set_code: 'dsk' },
      // A child set shares its parent's symbol: same address, same version.
      { ...printed, set_code: 'pdsk' },
      // The same file, changed at the source: another version.
      {
        ...printed,
        set_code: 'fdn',
        icon_source_uri: 'https://svgs.scryfall.io/sets/dsk.svg?1730000000',
      },
      { ...printed, set_code: 'lea', icon_source_uri: null },
      { ...printed, set_code: 'leb', icon_source_uri: '' },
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
      {
        set_code: 'dsk',
        set_name: 'Duskmourn',
        released_at: null,
        ...DSK_REFERENCE,
        reference_name: '',
        set_type: '',
        parent_set_code: '',
      },
    ] as never);

    const [set] = await listCardSets();

    expect(set).toMatchObject({ name: 'Duskmourn', setType: null, parentCode: null });
  });

  it('sorts by the set release date over its latest print date', async () => {
    vi.mocked(prisma.$queryRaw).mockResolvedValue([
      { set_code: 'dsk', set_name: null, released_at: new Date('2025-06-01'), ...DSK_REFERENCE },
      { set_code: 'fdn', set_name: null, released_at: new Date('2024-11-15'), ...UNKNOWN },
    ] as never);

    const result = await listCardSets();

    expect(result.map((set) => set.code)).toEqual(['fdn', 'dsk']);
    expect(result[1]?.releasedAt).toEqual(new Date('2024-09-27'));
  });

  it('orders newest-first, undated last, ties by code', async () => {
    const sameDay = new Date('2024-02-09');
    vi.mocked(prisma.$queryRaw).mockResolvedValue([
      { set_code: 'undated', set_name: 'Undated', released_at: null, ...UNKNOWN },
      { set_code: 'zzz', set_name: 'Zzz', released_at: sameDay, ...UNKNOWN },
      { set_code: 'old', set_name: 'Old', released_at: new Date('1993-08-05'), ...UNKNOWN },
      { set_code: 'aaa', set_name: 'Aaa', released_at: sameDay, ...UNKNOWN },
    ] as never);

    const result = await listCardSets();

    expect(result.map((set) => set.code)).toEqual(['aaa', 'zzz', 'old', 'undated']);
  });

  it('returns an empty list when there are no prints', async () => {
    vi.mocked(prisma.$queryRaw).mockResolvedValue([] as never);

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

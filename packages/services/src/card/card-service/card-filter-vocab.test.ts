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
  const ICON_PATHS = [{ d: 'M0 0h32v32z', evenOdd: true }];
  const DSK_ROW = {
    code: 'dsk',
    name: 'Duskmourn: House of Horror',
    setType: 'expansion',
    parentSetCode: null,
    releasedAt: new Date('2024-09-27'),
    iconViewBox: '0 0 32 32',
    iconPaths: ICON_PATHS,
  };

  it('details each printed set from the sets table', async () => {
    vi.mocked(prisma.cardPrint.groupBy).mockResolvedValue([
      { setCode: 'dsk', _max: { setName: 'Duskmourn', releasedAt: new Date('2024-09-20') } },
      { setCode: 'pdsk', _max: { setName: 'Duskmourn Promos', releasedAt: null } },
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

    expect(prisma.mtgSet.findMany).toHaveBeenCalledWith({
      where: { code: { in: ['dsk', 'pdsk'] } },
    });
    expect(result).toEqual([
      {
        code: 'dsk',
        name: 'Duskmourn: House of Horror',
        setType: 'expansion',
        parentCode: null,
        releasedAt: new Date('2024-09-27'),
        icon: { viewBox: '0 0 32 32', paths: ICON_PATHS },
      },
      {
        code: 'pdsk',
        name: 'Duskmourn: House of Horror Promos',
        setType: 'promo',
        parentCode: 'dsk',
        releasedAt: new Date('2024-09-27'),
        icon: { viewBox: '0 0 32 32', paths: ICON_PATHS },
      },
    ]);
  });

  it('keeps a printed set the sets sync has not recorded, named from its prints', async () => {
    vi.mocked(prisma.cardPrint.groupBy).mockResolvedValue([
      { setCode: 'new', _max: { setName: 'New Set', releasedAt: new Date('2024-02-09') } },
      { setCode: 'lea', _max: { setName: null, releasedAt: new Date('1993-08-05') } },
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
        icon: null,
      },
      {
        code: 'lea',
        name: 'LEA',
        setType: null,
        parentCode: null,
        releasedAt: new Date('1993-08-05'),
        icon: null,
      },
    ]);
  });

  it('drops a missing or malformed symbol to null', async () => {
    vi.mocked(prisma.cardPrint.groupBy).mockResolvedValue([
      { setCode: 'dsk', _max: { setName: null, releasedAt: null } },
      { setCode: 'fdn', _max: { setName: null, releasedAt: null } },
    ] as never);
    vi.mocked(prisma.mtgSet.findMany).mockResolvedValue([
      { ...DSK_ROW, iconViewBox: null, iconPaths: [] },
      { ...DSK_ROW, code: 'fdn', iconPaths: { not: 'an array' } },
    ] as never);

    const result = await listCardSets();

    expect(result.map((set) => set.icon)).toEqual([null, null]);
  });

  it('falls back past blank values from the sets table', async () => {
    vi.mocked(prisma.cardPrint.groupBy).mockResolvedValue([
      { setCode: 'dsk', _max: { setName: 'Duskmourn', releasedAt: null } },
    ] as never);
    vi.mocked(prisma.mtgSet.findMany).mockResolvedValue([
      { ...DSK_ROW, name: '', setType: '', parentSetCode: '' },
    ] as never);

    const [set] = await listCardSets();

    expect(set).toMatchObject({ name: 'Duskmourn', setType: null, parentCode: null });
  });

  it('sorts by the set release date over its latest print date', async () => {
    vi.mocked(prisma.cardPrint.groupBy).mockResolvedValue([
      { setCode: 'dsk', _max: { setName: null, releasedAt: new Date('2025-06-01') } },
      { setCode: 'fdn', _max: { setName: null, releasedAt: new Date('2024-11-15') } },
    ] as never);
    vi.mocked(prisma.mtgSet.findMany).mockResolvedValue([DSK_ROW] as never);

    const result = await listCardSets();

    expect(result.map((set) => set.code)).toEqual(['fdn', 'dsk']);
    expect(result[1]?.releasedAt).toEqual(new Date('2024-09-27'));
  });

  it('orders newest-first, undated last, ties by code', async () => {
    const sameDay = new Date('2024-02-09');
    vi.mocked(prisma.cardPrint.groupBy).mockResolvedValue([
      { setCode: 'undated', _max: { setName: 'Undated', releasedAt: null } },
      { setCode: 'zzz', _max: { setName: 'Zzz', releasedAt: sameDay } },
      { setCode: 'old', _max: { setName: 'Old', releasedAt: new Date('1993-08-05') } },
      { setCode: 'aaa', _max: { setName: 'Aaa', releasedAt: sameDay } },
    ] as never);
    vi.mocked(prisma.mtgSet.findMany).mockResolvedValue([] as never);

    const result = await listCardSets();

    expect(result.map((set) => set.code)).toEqual(['aaa', 'zzz', 'old', 'undated']);
  });

  it('returns an empty list when there are no prints', async () => {
    vi.mocked(prisma.cardPrint.groupBy).mockResolvedValue([] as never);
    vi.mocked(prisma.mtgSet.findMany).mockResolvedValue([] as never);

    expect(await listCardSets()).toEqual([]);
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

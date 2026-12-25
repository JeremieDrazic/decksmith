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

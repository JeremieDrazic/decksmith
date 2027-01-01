import { describe, expect, it } from 'vitest';

import { PAGE_SIZE } from '../page-size';

import { toSearchParams } from './to-search-params';

describe('toSearchParams', () => {
  it('names the URL query `query` and adds the fixed page size', () => {
    expect(toSearchParams({ q: 'dragon', page: 3 })).toMatchObject({
      query: 'dragon',
      page: 3,
      limit: PAGE_SIZE,
    });
  });

  it('carries every filter and the sort of the URL unchanged', () => {
    const filters = {
      colors: ['R' as const],
      identity: ['G' as const],
      rarities: ['rare' as const],
      cmcMin: 1,
      cmcMax: 4,
      formats: ['commander' as const],
      sets: ['fdn'],
      finishes: ['foil'],
      cardType: ['creature'],
      oracle: 'draw a card',
      keywords: ['Flying'],
      keywordsOp: 'and' as const,
      cardTypeOp: 'or' as const,
      sort: 'name' as const,
    };
    expect(toSearchParams({ ...filters, page: 1 })).toMatchObject(filters);
  });

  it('leaves an absent field absent, so an empty URL asks for the first page of everything', () => {
    const query = toSearchParams({ page: 1 });
    expect(Object.entries(query).filter(([, value]) => value !== undefined)).toEqual([
      ['page', 1],
      ['limit', PAGE_SIZE],
    ]);
  });

  it('gives two equal URLs equal queries, so the loader and the page share one cache entry', () => {
    expect(toSearchParams({ q: 'elf', page: 2 })).toEqual(toSearchParams({ q: 'elf', page: 2 }));
  });
});

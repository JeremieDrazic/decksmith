import { describe, expect, it } from 'vitest';

import { filtersToSearchPatch } from '../filters-to-search-patch/filters-to-search-patch';

import { searchToFilters } from './search-to-filters';

describe('searchToFilters', () => {
  it('gives the always-rendered multiple choices an empty array when the URL has none', () => {
    expect(searchToFilters({})).toEqual({
      colors: [],
      identity: [],
      rarities: [],
      sets: [],
    });
  });

  it('gives two different URLs the same empty array, so an untouched control keeps its value', () => {
    expect(searchToFilters({ sets: ['fdn'] }).colors).toBe(searchToFilters({ oracle: 'x' }).colors);
  });

  it('carries every filter param of the URL', () => {
    const search = {
      colors: ['R' as const],
      identity: ['G' as const],
      rarities: ['rare' as const],
      cmcMin: 2,
      cmcMax: 4,
      formats: ['commander' as const],
      sets: ['fdn'],
      finishes: ['foil'],
      cardType: ['Creature'],
      oracle: 'draw a card',
      keywords: ['Flying', 'Trample'],
      keywordsOp: 'and' as const,
      cardTypeOp: 'or' as const,
    };
    expect(searchToFilters(search)).toEqual(search);
  });

  it('ignores the params that are not filters', () => {
    const search = { sets: ['fdn'], q: 'bolt', page: 3, sort: 'name' };
    expect(searchToFilters(search)).toEqual({
      colors: [],
      identity: [],
      rarities: [],
      sets: ['fdn'],
    });
  });

  it('is the inverse of filtersToSearchPatch', () => {
    const search = { sets: ['fdn', 'blb'], keywords: ['Flying'], cmcMax: 3 };
    expect(filtersToSearchPatch(searchToFilters(search))).toMatchObject(search);
  });
});

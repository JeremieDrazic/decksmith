import { describe, expect, it } from 'vitest';

import type { CardFilters } from '../card-filters.types';
import { filtersToSearchPatch } from './filters-to-search-patch';

/** The UI's empty filter state (what a Reset maps). */
const EMPTY: CardFilters = { colors: [], identity: [], rarities: [], sets: [] };

describe('filtersToSearchPatch', () => {
  it('maps an empty filter state to all-undefined (a reset clears every param)', () => {
    expect(filtersToSearchPatch(EMPTY)).toEqual({
      colors: undefined,
      identity: undefined,
      rarities: undefined,
      cmcMin: undefined,
      cmcMax: undefined,
      formats: undefined,
      sets: undefined,
      finishes: undefined,
      cardType: undefined,
      oracle: undefined,
      keywords: undefined,
      keywordsOp: undefined,
      cardTypeOp: undefined,
    });
  });

  it('passes several rarities and finishes through, and drops empty ones', () => {
    const patch = filtersToSearchPatch({
      ...EMPTY,
      rarities: ['rare', 'mythic'],
      finishes: ['foil', 'etched'],
    });
    expect(patch.rarities).toEqual(['rare', 'mythic']);
    expect(patch.finishes).toEqual(['foil', 'etched']);
    expect(filtersToSearchPatch({ ...EMPTY, finishes: [] }).finishes).toBeUndefined();
  });

  it('passes the multi-selects through and drops empty arrays', () => {
    const patch = filtersToSearchPatch({ ...EMPTY, colors: ['R'], sets: ['fdn', 'cmm'] });
    expect(patch.colors).toEqual(['R']);
    expect(patch.sets).toEqual(['fdn', 'cmm']);
    expect(patch.identity).toBeUndefined();
  });

  it('writes the AND operator', () => {
    expect(
      filtersToSearchPatch({ ...EMPTY, keywords: ['Flying', 'Trample'], keywordsOp: 'and' })
        .keywordsOp
    ).toBe('and');
  });

  it('keeps the AND operator below two keywords, set ahead of picking', () => {
    expect(filtersToSearchPatch({ ...EMPTY, keywordsOp: 'and' }).keywordsOp).toBe('and');
    expect(
      filtersToSearchPatch({ ...EMPTY, keywords: ['Flying'], keywordsOp: 'and' }).keywordsOp
    ).toBe('and');
  });

  it('never writes the OR operator (it is the absent default)', () => {
    expect(
      filtersToSearchPatch({ ...EMPTY, keywords: ['Flying', 'Trample'], keywordsOp: 'or' })
        .keywordsOp
    ).toBeUndefined();
  });

  it('drops keywords entirely when the list is empty', () => {
    expect(filtersToSearchPatch({ ...EMPTY, keywords: [] }).keywords).toBeUndefined();
  });

  it('writes the card-type operator only as or (and is the default)', () => {
    expect(filtersToSearchPatch({ ...EMPTY, cardTypeOp: 'or' }).cardTypeOp).toBe('or');
    expect(filtersToSearchPatch({ ...EMPTY, cardTypeOp: 'and' }).cardTypeOp).toBeUndefined();
    expect(filtersToSearchPatch(EMPTY).cardTypeOp).toBeUndefined();
  });
});

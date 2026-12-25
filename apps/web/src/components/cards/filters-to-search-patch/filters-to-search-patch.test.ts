import { describe, expect, it } from 'vitest';

import type { CardFilters } from '../card-filters.types';
import { filtersToSearchPatch } from './filters-to-search-patch';

/** The UI's empty filter state (what a Reset maps). */
const EMPTY: CardFilters = { colors: [], identity: [], rarity: '', sets: [] };

describe('filtersToSearchPatch', () => {
  it('maps an empty filter state to all-undefined (a reset clears every param)', () => {
    expect(filtersToSearchPatch(EMPTY)).toEqual({
      colors: undefined,
      identity: undefined,
      rarities: undefined,
      cmcMin: undefined,
      cmcMax: undefined,
      format: undefined,
      sets: undefined,
      finishes: undefined,
      cardType: undefined,
      oracle: undefined,
      keywords: undefined,
      keywordsOp: undefined,
    });
  });

  it('wraps the single-select rarity and finish as one-element arrays', () => {
    const patch = filtersToSearchPatch({ ...EMPTY, rarity: 'mythic', finish: 'foil' });
    expect(patch.rarities).toEqual(['mythic']);
    expect(patch.finishes).toEqual(['foil']);
  });

  it('passes the multi-selects through and drops empty arrays', () => {
    const patch = filtersToSearchPatch({ ...EMPTY, colors: ['R'], sets: ['fdn', 'cmm'] });
    expect(patch.colors).toEqual(['R']);
    expect(patch.sets).toEqual(['fdn', 'cmm']);
    expect(patch.identity).toBeUndefined();
  });

  it('keeps the AND operator only with two or more keywords', () => {
    expect(
      filtersToSearchPatch({ ...EMPTY, keywords: ['Flying', 'Trample'], keywordsOp: 'and' })
        .keywordsOp
    ).toBe('and');
  });

  it('drops the operator when fewer than two keywords remain', () => {
    expect(
      filtersToSearchPatch({ ...EMPTY, keywords: ['Flying'], keywordsOp: 'and' }).keywordsOp
    ).toBeUndefined();
  });

  it('never writes the OR operator (it is the absent default)', () => {
    expect(
      filtersToSearchPatch({ ...EMPTY, keywords: ['Flying', 'Trample'], keywordsOp: 'or' })
        .keywordsOp
    ).toBeUndefined();
  });

  it('drops keywords entirely when the list is empty', () => {
    const patch = filtersToSearchPatch({ ...EMPTY, keywords: [], keywordsOp: 'and' });
    expect(patch.keywords).toBeUndefined();
    expect(patch.keywordsOp).toBeUndefined();
  });
});

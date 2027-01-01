import { describe, expect, it } from 'vitest';

import type { CardFilters } from '../card-filters.types';

import { countActiveFilters } from './count-active-filters';

const NONE: CardFilters = { colors: [], identity: [], rarities: [], sets: [] };

describe('countActiveFilters', () => {
  it('counts nothing when no filter is set', () => {
    expect(countActiveFilters(NONE)).toBe(0);
  });

  it('counts each value of a multiple choice', () => {
    expect(
      countActiveFilters({
        colors: ['U', 'R'],
        identity: [],
        rarities: ['rare', 'mythic'],
        sets: ['fdn'],
        formats: ['commander', 'modern'],
        finishes: ['foil'],
        keywords: ['Flying', 'Trample'],
      })
    ).toBe(10);
  });

  it('counts a single criterion once, whatever it holds', () => {
    expect(countActiveFilters({ ...NONE, identity: ['W', 'U', 'B'] })).toBe(1);
    expect(countActiveFilters({ ...NONE, cardType: ['legendary', 'creature'] })).toBe(1);
    expect(countActiveFilters({ ...NONE, oracle: 'draw a card' })).toBe(1);
  });

  it('counts the mana-value range once, with one bound or both', () => {
    expect(countActiveFilters({ ...NONE, cmcMin: 2 })).toBe(1);
    expect(countActiveFilters({ ...NONE, cmcMax: 0 })).toBe(1);
    expect(countActiveFilters({ ...NONE, cmcMin: 2, cmcMax: 4 })).toBe(1);
  });

  it('ignores an operator and an empty or blank optional field', () => {
    expect(
      countActiveFilters({
        ...NONE,
        keywordsOp: 'and',
        cardTypeOp: 'or',
        cardType: [],
        keywords: [],
        formats: [],
        finishes: [],
        oracle: '',
      })
    ).toBe(0);
  });
});

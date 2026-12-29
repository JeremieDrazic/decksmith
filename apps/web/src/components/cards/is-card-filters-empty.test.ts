import { describe, expect, it } from 'vitest';

import type { CardFilters } from './card-filters.types';
import { isCardFiltersEmpty } from './is-card-filters-empty';

/** A fully-cleared filter state (every dimension at its empty value). */
const EMPTY: CardFilters = { colors: [], identity: [], rarities: [], sets: [] };

describe('isCardFiltersEmpty', () => {
  it('is true when every dimension is at its empty value', () => {
    expect(isCardFiltersEmpty(EMPTY)).toBe(true);
  });

  it('treats absent optionals and empty arrays as empty', () => {
    expect(
      isCardFiltersEmpty({
        ...EMPTY,
        cardType: [],
        oracle: '',
        cmcMin: undefined,
        cmcMax: undefined,
        format: undefined,
        finish: undefined,
      })
    ).toBe(true);
  });

  it('is false when a required multi-select holds a value', () => {
    expect(isCardFiltersEmpty({ ...EMPTY, colors: ['U'] })).toBe(false);
    expect(isCardFiltersEmpty({ ...EMPTY, identity: ['R', 'G'] })).toBe(false);
    expect(isCardFiltersEmpty({ ...EMPTY, sets: ['fdn'] })).toBe(false);
  });

  it('is false for any single active optional dimension', () => {
    expect(isCardFiltersEmpty({ ...EMPTY, rarities: ['mythic'] })).toBe(false);
    expect(isCardFiltersEmpty({ ...EMPTY, cardType: ['Creature'] })).toBe(false);
    expect(isCardFiltersEmpty({ ...EMPTY, oracle: 'draw a card' })).toBe(false);
    // Only `undefined`/`''` count as "no oracle filter" — whitespace is active, matching the
    // component's previous truthy check (though the route trims it before it gets here).
    expect(isCardFiltersEmpty({ ...EMPTY, oracle: ' ' })).toBe(false);
    expect(isCardFiltersEmpty({ ...EMPTY, format: 'commander' })).toBe(false);
    expect(isCardFiltersEmpty({ ...EMPTY, finish: 'foil' })).toBe(false);
  });

  it('counts a mana-value filter as active from either bound alone', () => {
    expect(isCardFiltersEmpty({ ...EMPTY, cmcMin: 3 })).toBe(false);
    expect(isCardFiltersEmpty({ ...EMPTY, cmcMax: 5 })).toBe(false);
    expect(isCardFiltersEmpty({ ...EMPTY, cmcMin: 0 })).toBe(false);
  });
});

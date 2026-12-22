import { describe, expect, it } from 'vitest';

import { prototypeCards } from './prototype-cards';
import { filterPrototypeCards } from './filter-prototype-cards';
import type { BrowserFilters } from './card-browser.types';

const defaults: BrowserFilters = {
  query: '',
  colors: [],
  rarity: '',
  manaValue: '',
  manaOperator: 'eq',
  sort: 'name',
};

describe('prototype fixture matching', () => {
  it('combines committed terms and live text, ignoring empty trailing chip drafts', () => {
    const result = filterPrototypeCards(prototypeCards, {
      ...defaults,
      criteria: { cardType: 'Creature | Bird', oracle: 'Flying | Add | ' },
    });
    expect(result.map((card) => card.name)).toEqual(['Birds of Paradise']);
    expect(
      filterPrototypeCards(prototypeCards, {
        ...defaults,
        criteria: { cardType: 'Creature | Artifact' },
      })
    ).toHaveLength(0);
    expect(
      filterPrototypeCards(prototypeCards, { ...defaults, criteria: { oracle: ' | ' } })
    ).toHaveLength(prototypeCards.length);
  });

  it('uses a Commander color subset including colorless cards', () => {
    const cards = filterPrototypeCards(prototypeCards, {
      ...defaults,
      criteria: { identity: 'G' },
    });
    expect(cards.some((card) => card.name === 'Sol Ring')).toBe(true);
    expect(cards.some((card) => card.name === 'Growth Spiral')).toBe(false);
    expect(cards.every((card) => card.colorIdentity.every((color) => color === 'G'))).toBe(true);
    expect(
      filterPrototypeCards(prototypeCards, { ...defaults, criteria: { identity: 'C' } }).every(
        (card) => card.colorIdentity.length === 0
      )
    ).toBe(true);
  });
  it('compares numeric characteristics including zero and excludes absent or variable values', () => {
    const result = filterPrototypeCards(prototypeCards, {
      ...defaults,
      criteria: { power: 'eq:0' },
    });
    expect(result.some((card) => card.name === 'Birds of Paradise')).toBe(true);
    expect(result.every((card) => card.power === '0')).toBe(true);
    const cases = prototypeCards
      .slice(0, 3)
      .map((card, index) => ({ ...card, power: ['*', null, '2'][index] ?? null }));
    expect(filterPrototypeCards(cases, { ...defaults, criteria: { power: 'gte:1' } })).toHaveLength(
      1
    );
    expect(
      filterPrototypeCards(cases, { ...defaults, criteria: { power: 'eq:wrong' } })
    ).toHaveLength(0);
  });
  it('combines finish with the displayed edition and preserves fixtures', () => {
    const result = filterPrototypeCards(prototypeCards, {
      ...defaults,
      criteria: { finish: 'foil', minimumPrice: '1' },
    });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((card) => card.finishes.includes('foil') && Number(card.price) >= 1)).toBe(
      true
    );
    expect(
      filterPrototypeCards(prototypeCards, { ...defaults, criteria: { finish: 'unknown' } })
    ).toHaveLength(0);
  });

  it('combines edition, chosen format, type, rules and inclusive euro bounds', () => {
    const matches = filterPrototypeCards(prototypeCards, {
      ...defaults,
      criteria: {
        edition: 'TRC',
        format: 'commander',
        cardType: 'artifact',
        oracle: 'add',
        minimumPrice: '1.25',
        maximumPrice: '1.25',
      },
    });
    expect(matches.map((card) => card.name)).toEqual(['Sol Ring']);
    expect(
      filterPrototypeCards(matches, { ...defaults, criteria: { format: 'standard' } })
    ).toEqual([]);
  });
  it('sorts without mutating fixtures and searches names or rules with trimmed input', () => {
    const before = prototypeCards.map((card) => card.oracleId);
    expect(
      filterPrototypeCards(prototypeCards, { ...defaults, query: ' CULTIVATE ' }).map(
        (card) => card.name
      )
    ).toContain('Cultivate');
    expect(
      filterPrototypeCards(prototypeCards, { ...defaults, query: 'search your library' }).length
    ).toBeGreaterThan(1);
    expect(prototypeCards.map((card) => card.oracleId)).toEqual(before);
  });
  it('combines filters, using any selected colour and treating colourless as no colours', () => {
    const result = filterPrototypeCards(prototypeCards, {
      ...defaults,
      colors: ['C'],
      manaValue: '1',
      manaOperator: 'lte',
    });
    expect(result.map((card) => card.name)).toEqual(['Sol Ring']);
    expect(
      filterPrototypeCards(prototypeCards, { ...defaults, colors: ['U', 'G'] }).map(
        (card) => card.name
      )
    ).toContain('Growth Spiral');
    expect(
      filterPrototypeCards(prototypeCards, {
        ...defaults,
        rarity: 'common',
        manaValue: '1',
        manaOperator: 'lte',
      }).every((card) => card.rarity === 'common' && card.cmc <= 1)
    ).toBe(true);
  });
  it('compares mana exactly by default, includes bounds and handles zero or no value', () => {
    const exact = filterPrototypeCards(prototypeCards, { ...defaults, manaValue: '2' });
    expect(exact.length).toBeGreaterThan(0);
    expect(exact.every((card) => card.cmc === 2)).toBe(true);
    for (const manaOperator of ['gte', 'lte'] as const) {
      const result = filterPrototypeCards(prototypeCards, {
        ...defaults,
        manaValue: '2',
        manaOperator,
      });
      expect(result.some((card) => card.cmc === 2)).toBe(true);
      expect(result.every((card) => (manaOperator === 'gte' ? card.cmc >= 2 : card.cmc <= 2))).toBe(
        true
      );
    }
    const zeroFixtures = prototypeCards.slice(0, 2).map((card, index) => ({ ...card, cmc: index }));
    const zero = filterPrototypeCards(zeroFixtures, { ...defaults, manaValue: '0' });
    expect(zero).toHaveLength(1);
    expect(zero.at(0)?.cmc).toBe(0);
    expect(filterPrototypeCards(prototypeCards, { ...defaults, manaOperator: 'gte' })).toHaveLength(
      prototypeCards.length
    );
  });
  it('sorts table quantities, print metadata and EUR prices locally', () => {
    for (const sort of ['owned', 'proxies', 'decks', 'price', 'cmc', 'type'] as const) {
      const sorted = filterPrototypeCards(prototypeCards, { ...defaults, sort });
      expect(sorted).toHaveLength(prototypeCards.length);
      const values = sorted.map((card) =>
        sort === 'decks'
          ? card.decks.length
          : sort === 'price'
            ? card.price === null
              ? Infinity
              : Number(card.price)
            : sort === 'type'
              ? (card.typeLine ?? '')
              : card[sort]
      );
      expect(values).toEqual(
        [...values].sort((a, b) =>
          typeof a === 'string' && typeof b === 'string'
            ? a.localeCompare(b)
            : Number(a) - Number(b)
        )
      );
    }
  });
  it('reverses table sorting while keeping unknown EUR prices last', () => {
    const byName = filterPrototypeCards(prototypeCards, defaults);
    expect(filterPrototypeCards(prototypeCards, defaults, true)).toEqual([...byName].reverse());
    const prices = filterPrototypeCards(prototypeCards, { ...defaults, sort: 'price' }, true);
    expect(prices.at(-1)?.price).toBeNull();
    const known = prices.filter((card) => card.price !== null).map((card) => Number(card.price));
    expect(known).toEqual([...known].sort((a, b) => b - a));
  });
  it('sorts edition codes in either direction, including cards from the same set', () => {
    const filters = { ...defaults, sort: 'set' as const };
    const codes = filterPrototypeCards(prototypeCards, filters).map((card) => card.setCode);
    expect(codes).toEqual([...codes].sort());
    expect(filterPrototypeCards(prototypeCards, filters, true).map((card) => card.setCode)).toEqual(
      [...codes].reverse()
    );
    expect(filterPrototypeCards([], filters)).toEqual([]);
  });
  it('handles empty data, no matches and clearing every filter', () => {
    expect(filterPrototypeCards([], defaults)).toEqual([]);
    expect(filterPrototypeCards(prototypeCards, { ...defaults, query: 'not-a-card' })).toEqual([]);
    expect(filterPrototypeCards(prototypeCards, defaults)).toHaveLength(prototypeCards.length);
  });
});

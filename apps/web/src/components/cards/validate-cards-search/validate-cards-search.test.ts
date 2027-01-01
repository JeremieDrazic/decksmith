import { describe, expect, it } from 'vitest';

import { validateCardsSearch } from './validate-cards-search';

describe('validateCardsSearch', () => {
  it('keeps a valid browse state and coerces the numbers the URL gives as text', () => {
    expect(
      validateCardsSearch({
        q: 'dragon',
        colors: ['R', 'U'],
        rarities: ['rare'],
        cmcMin: '3',
        cmcMax: 5,
        keywords: ['Flying'],
        keywordsOp: 'and',
        sort: 'name',
        page: '4',
      })
    ).toMatchObject({
      q: 'dragon',
      colors: ['R', 'U'],
      rarities: ['rare'],
      cmcMin: 3,
      cmcMax: 5,
      keywords: ['Flying'],
      keywordsOp: 'and',
      sort: 'name',
      page: 4,
    });
  });

  it('starts an empty URL on the first page, with no filter', () => {
    const search = validateCardsSearch({});
    expect(search.page).toBe(1);
    expect(Object.entries(search).filter(([, value]) => value !== undefined)).toEqual([
      ['page', 1],
    ]);
  });

  it('drops a malformed field alone and keeps the valid ones', () => {
    const search = validateCardsSearch({
      q: 'elf',
      colors: ['R', 'purple'],
      cmcMin: -2,
      page: 'last',
      sets: ['fdn'],
    });
    expect(search.colors).toBeUndefined();
    expect(search.cmcMin).toBeUndefined();
    expect(search.page).toBe(1);
    expect(search.q).toBe('elf');
    expect(search.sets).toEqual(['fdn']);
  });

  it('treats a blank query as no query', () => {
    expect(validateCardsSearch({ q: '   ' }).q).toBeUndefined();
  });

  it('dedupes the multiple choices of a hand-edited URL', () => {
    const search = validateCardsSearch({
      sets: ['fdn', 'fdn', 'dsk'],
      rarities: ['rare', 'rare'],
      finishes: ['foil', 'foil'],
      formats: ['commander', 'commander'],
      keywords: ['Flying', 'Trample', 'Flying'],
    });
    expect(search.sets).toEqual(['fdn', 'dsk']);
    expect(search.rarities).toEqual(['rare']);
    expect(search.finishes).toEqual(['foil']);
    expect(search.formats).toEqual(['commander']);
    expect(search.keywords).toEqual(['Flying', 'Trample']);
  });

  it('drops a relevance sort that has no query to rank by, and keeps it with one', () => {
    expect(validateCardsSearch({ sort: 'relevance' }).sort).toBeUndefined();
    expect(validateCardsSearch({ sort: 'relevance', q: 'dragon' }).sort).toBe('relevance');
    expect(validateCardsSearch({ sort: 'name' }).sort).toBe('name');
  });

  it('keeps the keyword operator with no keyword picked yet', () => {
    expect(validateCardsSearch({ keywordsOp: 'and' }).keywordsOp).toBe('and');
  });
});

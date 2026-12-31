import { describe, expect, it } from 'vitest';

import { applyFiltersPatch } from './apply-filters-patch';

describe('applyFiltersPatch', () => {
  it('merges the patch into the filters of the previous URL and returns to page 1', () => {
    const search = { q: 'bolt', sort: 'name', page: 4, sets: ['fdn'], keywords: ['Flying'] };
    expect(applyFiltersPatch(search, { sets: ['fdn', 'blb'] })).toMatchObject({
      q: 'bolt',
      sort: 'name',
      page: 1,
      sets: ['fdn', 'blb'],
      keywords: ['Flying'],
    });
  });

  it('clears a field the patch sets to undefined', () => {
    const next = applyFiltersPatch({ oracle: 'draw a card', sets: ['fdn'] }, { oracle: undefined });
    expect(next.oracle).toBeUndefined();
    expect(next.sets).toEqual(['fdn']);
  });

  it('writes the URL in canonical form: an emptied choice leaves it', () => {
    expect(applyFiltersPatch({ sets: ['fdn'] }, { sets: [] }).sets).toBeUndefined();
  });

  it('keeps an operator chosen before any keyword', () => {
    expect(applyFiltersPatch({}, { keywordsOp: 'and' }).keywordsOp).toBe('and');
    expect(applyFiltersPatch({ keywordsOp: 'and' as const }, { sets: ['fdn'] }).keywordsOp).toBe(
      'and'
    );
  });

  it('keeps a field the patch does not name: a reset replaces the state, it does not patch', () => {
    const next = applyFiltersPatch(
      { sets: ['fdn'], oracle: 'flying', page: 2 },
      { colors: [], identity: [], rarities: [], sets: [] }
    );
    expect(next).toMatchObject({ page: 1, sets: undefined, oracle: 'flying' });
  });
});

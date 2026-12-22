import { describe, expect, it } from 'vitest';

import { resolveCardSort } from './card-sort';

describe('resolveCardSort', () => {
  it('honours an explicit sort', () => {
    expect(resolveCardSort('name', false)).toBe('name');
    expect(resolveCardSort('cmc', true)).toBe('cmc');
    expect(resolveCardSort('released', false)).toBe('released');
  });

  it('defaults to released when no sort and no query (not name)', () => {
    // Guards the real bug: the UI used to show `name`, but the API browses newest-first.
    expect(resolveCardSort(undefined, false)).toBe('released');
  });

  it('defaults to relevance when no sort but a query is present', () => {
    expect(resolveCardSort(undefined, true)).toBe('relevance');
  });

  it('ignores an explicit relevance when there is no query (nothing to rank)', () => {
    expect(resolveCardSort('relevance', false)).toBe('released');
  });

  it('keeps an explicit relevance when a query is present', () => {
    expect(resolveCardSort('relevance', true)).toBe('relevance');
  });
});

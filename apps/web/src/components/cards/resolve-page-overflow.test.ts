import { describe, expect, it } from 'vitest';

import { resolvePageOverflow } from './resolve-page-overflow';

describe('resolvePageOverflow', () => {
  it('returns null when the page is within range', () => {
    expect(resolvePageOverflow(3, 5)).toBeNull();
  });

  it('returns the last page when the requested page overflows', () => {
    expect(resolvePageOverflow(9999, 5)).toBe(5);
  });

  it('returns null on the last page exactly (inclusive bound)', () => {
    expect(resolvePageOverflow(5, 5)).toBeNull();
  });

  it('returns null for a no-results set (pageCount 0), leaving the empty state', () => {
    expect(resolvePageOverflow(9999, 0)).toBeNull();
  });
});

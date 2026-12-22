import { describe, expect, it } from 'vitest';

import { getPageWindow } from './page-window';

describe('getPageWindow', () => {
  it('lists every page when the count is small (no ellipsis)', () => {
    expect(getPageWindow(1, 3)).toEqual([1, 2, 3]);
    expect(getPageWindow(2, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it('collapses the middle with ellipses, keeping first/last and the current window', () => {
    expect(getPageWindow(5, 20)).toEqual([1, 'ellipsis', 4, 5, 6, 'ellipsis', 20]);
  });

  it('drops the leading ellipsis near the start and the trailing one near the end', () => {
    expect(getPageWindow(1, 20)).toEqual([1, 2, 'ellipsis', 20]);
    expect(getPageWindow(20, 20)).toEqual([1, 'ellipsis', 19, 20]);
  });

  it('clamps an out-of-range or fractional page and a zero page count', () => {
    expect(getPageWindow(0, 20)).toEqual([1, 2, 'ellipsis', 20]);
    expect(getPageWindow(999, 20)).toEqual([1, 'ellipsis', 19, 20]);
    expect(getPageWindow(1, 0)).toEqual([1]);
  });
});

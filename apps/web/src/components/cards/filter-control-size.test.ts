import { describe, expect, it } from 'vitest';

import { filterControlSize } from './filter-control-size';

describe('filterControlSize', () => {
  it('maps a wide viewport to md (36px) — the chip-bearing floor', () => {
    expect(filterControlSize(true)).toBe('md');
  });

  it('maps a narrow viewport to lg (44px) for touch', () => {
    expect(filterControlSize(false)).toBe('lg');
  });

  it('never returns sm — a chip-bearing control cannot seat a 24px remove at 32px', () => {
    expect(filterControlSize(true)).not.toBe('sm');
    expect(filterControlSize(false)).not.toBe('sm');
  });
});

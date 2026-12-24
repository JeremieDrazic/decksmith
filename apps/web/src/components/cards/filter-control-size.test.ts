import { describe, expect, it } from 'vitest';

import { filterControlSize } from './filter-control-size';

describe('filterControlSize', () => {
  it('maps a wide viewport to the DS desktop size sm (32px)', () => {
    expect(filterControlSize(true)).toBe('sm');
  });

  it('maps a narrow viewport to lg (44px) for touch', () => {
    expect(filterControlSize(false)).toBe('lg');
  });

  it('never returns md — the panel uses the DS-mapped sizes (sm desktop / lg mobile), not an inflated 36px', () => {
    expect(filterControlSize(true)).not.toBe('md');
    expect(filterControlSize(false)).not.toBe('md');
  });
});

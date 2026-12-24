import { describe, expect, it } from 'vitest';

import { CONTROL_HEIGHT } from './control-height';
import { CONTROL_MIN_HEIGHT } from './control-min-height';

describe('CONTROL_MIN_HEIGHT', () => {
  it('has the same sizes as CONTROL_HEIGHT', () => {
    expect(Object.keys(CONTROL_MIN_HEIGHT)).toEqual(Object.keys(CONTROL_HEIGHT));
  });

  // The two maps are hand-paired literals (Tailwind v4 cannot see a `.replace`-derived class),
  // so this guards that a chip-bearing control's floor matches a plain control of the same size.
  it('mirrors each CONTROL_HEIGHT value as its min-h-* counterpart', () => {
    for (const size of Object.keys(CONTROL_HEIGHT) as (keyof typeof CONTROL_HEIGHT)[]) {
      expect(CONTROL_MIN_HEIGHT[size]).toBe(CONTROL_HEIGHT[size].replace('h-', 'min-h-'));
    }
  });
});

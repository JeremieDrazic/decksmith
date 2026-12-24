import { describe, expect, it } from 'vitest';

import { CONTROL_TOUCH } from './control-touch';

describe('CONTROL_TOUCH', () => {
  // The shared value behind the `touch` variant of Button/IconButton/Toggle. Guarded as full
  // literals because Tailwind v4 only sees classes written out in source (never interpolated).
  it('floors both axes at 44px (h-11/w-11) on mobile', () => {
    expect(CONTROL_TOUCH).toContain('min-h-11');
    expect(CONTROL_TOUCH).toContain('min-w-11');
  });

  it('releases both axes at the md breakpoint so the control falls back to its own size', () => {
    expect(CONTROL_TOUCH).toContain('md:min-h-0');
    expect(CONTROL_TOUCH).toContain('md:min-w-0');
  });
});

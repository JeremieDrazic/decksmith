import { describe, expect, it } from 'vitest';

import { FIELD_CHIP } from './field-chip';

/** Tailwind spacing step → px (`h-6` = 24px, `py-0.5` = 2px per side). */
const px = (cls: string) => Number(/-(\d+(?:\.\d+)?)$/.exec(cls)?.[1]) * 4;

describe('FIELD_CHIP', () => {
  it('keeps one chip row within each control height (border-box, 1px border)', () => {
    const heights = { sm: 32, md: 36, lg: 44 } as const;
    for (const size of ['sm', 'md', 'lg'] as const) {
      const { pad, chip } = FIELD_CHIP[size];
      expect(px(chip) + px(pad) * 2 + 2).toBeLessThanOrEqual(heights[size]);
    }
  });

  it('gives the inline input the chip height, so a row never grows for the input', () => {
    for (const size of ['sm', 'md', 'lg'] as const) {
      expect(FIELD_CHIP[size].input).toContain(`:${FIELD_CHIP[size].chip}`);
    }
  });

  it('grows chips with the size, never shrinks them', () => {
    expect(px(FIELD_CHIP.sm.chip)).toBeLessThan(px(FIELD_CHIP.md.chip));
    expect(px(FIELD_CHIP.md.chip)).toBeLessThan(px(FIELD_CHIP.lg.chip));
  });
});

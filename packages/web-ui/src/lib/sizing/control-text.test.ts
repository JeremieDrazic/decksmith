import { describe, expect, it } from 'vitest';

import { FIELD_CONTROL } from '../field-control';
import { CONTROL_TEXT } from './control-text';

describe('CONTROL_TEXT', () => {
  it('maps sm to the smaller text size and md/lg to the larger one', () => {
    expect(CONTROL_TEXT.sm).toContain('text-xs');
    expect(CONTROL_TEXT.md).toContain('text-sm');
    expect(CONTROL_TEXT.lg).toContain('text-sm');
  });

  // The point of extracting this map: every control's text size comes from it, so FIELD_CONTROL
  // (used by Select / SearchableSelect / NumberField) must compose it rather than keep a parallel
  // text-* literal that could drift — the SearchableMultiSelect incident this fix closes.
  it('is the text source FIELD_CONTROL.sizes composes', () => {
    for (const size of Object.keys(CONTROL_TEXT) as (keyof typeof CONTROL_TEXT)[]) {
      expect(FIELD_CONTROL.sizes[size]).toContain(CONTROL_TEXT[size]);
    }
  });
});

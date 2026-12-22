import { describe, expect, it } from 'vitest';
import { CardViewerPreferencesSchema, UpdatePreferencesInputSchema } from './preferences.js';

describe('card viewer preferences', () => {
  it('defaults to explicit activation and dragging', () => {
    expect(CardViewerPreferencesSchema.parse({})).toEqual({
      automatic: false,
      interaction: 'drag',
    });
  });
  it('does not reset automatic activation when only changing movement', () => {
    expect(
      UpdatePreferencesInputSchema.parse({ cardViewer: { interaction: 'hover' } }).cardViewer
    ).toEqual({ interaction: 'hover' });
  });
  it('rejects unknown interaction modes and non-boolean activation', () => {
    expect(CardViewerPreferencesSchema.safeParse({ interaction: 'spin' }).success).toBe(false);
    expect(CardViewerPreferencesSchema.safeParse({ automatic: 'true' }).success).toBe(false);
  });
});

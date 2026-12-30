import { describe, expect, it } from 'vitest';

import { SetIconSchema } from './sets.js';

const ICON = { viewBox: '0 0 32 32', paths: [{ d: 'M0 0h32v32z', evenOdd: true }] };

describe('SetIconSchema', () => {
  it('accepts a symbol with its viewBox and paths', () => {
    expect(SetIconSchema.parse(ICON)).toEqual(ICON);
  });

  it('rejects a symbol with no path', () => {
    expect(SetIconSchema.safeParse({ ...ICON, paths: [] }).success).toBe(false);
  });

  it('rejects a path without its fill rule', () => {
    expect(SetIconSchema.safeParse({ ...ICON, paths: [{ d: 'M0 0z' }] }).success).toBe(false);
  });
});

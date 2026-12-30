import { describe, expect, it } from 'vitest';

import { CardSetSchema, SetIconSchema } from './sets.js';

const DSK = {
  code: 'dsk',
  name: 'Duskmourn: House of Horror',
  setType: 'expansion',
  parentCode: null,
  releasedAt: '2024-09-27',
  icon: { viewBox: '0 0 32 32', paths: [{ d: 'M0 0h32v32z', evenOdd: true }] },
};

describe('CardSetSchema', () => {
  it('accepts a set with its symbol, type and release date', () => {
    expect(CardSetSchema.parse(DSK)).toEqual(DSK);
  });

  it('accepts a set the sets sync has not recorded yet (nulls)', () => {
    const unknown = {
      code: 'xyz',
      name: 'XYZ',
      setType: null,
      parentCode: null,
      releasedAt: null,
      icon: null,
    };
    expect(CardSetSchema.parse(unknown)).toEqual(unknown);
  });

  it('rejects an icon with no path', () => {
    expect(
      CardSetSchema.safeParse({ ...DSK, icon: { viewBox: '0 0 1 1', paths: [] } }).success
    ).toBe(false);
  });

  it('rejects a release date with a time', () => {
    expect(CardSetSchema.safeParse({ ...DSK, releasedAt: '2024-09-27T00:00:00Z' }).success).toBe(
      false
    );
  });
});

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

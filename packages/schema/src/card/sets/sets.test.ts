import { describe, expect, it } from 'vitest';

import { CardSetSchema, SetSymbolSchema } from './sets.js';

const DSK = {
  code: 'dsk',
  name: 'Duskmourn: House of Horror',
  setType: 'expansion',
  parentCode: null,
  releasedAt: '2024-09-27',
  symbolVersion: '3f2a9c1b07de',
};

describe('CardSetSchema', () => {
  it('accepts a set with its type, release date and symbol version', () => {
    expect(CardSetSchema.parse(DSK)).toEqual(DSK);
  });

  it('accepts a set the sets sync has not recorded yet (nulls)', () => {
    const unknown = {
      code: 'xyz',
      name: 'XYZ',
      setType: null,
      parentCode: null,
      releasedAt: null,
      symbolVersion: null,
    };
    expect(CardSetSchema.parse(unknown)).toEqual(unknown);
  });

  it('rejects an empty symbol version', () => {
    expect(CardSetSchema.safeParse({ ...DSK, symbolVersion: '' }).success).toBe(false);
  });

  it('rejects a release date with a time', () => {
    expect(CardSetSchema.safeParse({ ...DSK, releasedAt: '2024-09-27T00:00:00Z' }).success).toBe(
      false
    );
  });
});

describe('SetSymbolSchema', () => {
  const SYMBOL = { viewBox: '0 0 32 32', paths: [{ d: 'M0 0h32v32z', evenOdd: true }] };

  it('accepts a symbol with its viewBox and paths', () => {
    expect(SetSymbolSchema.parse(SYMBOL)).toEqual(SYMBOL);
  });

  it('rejects a symbol with no path', () => {
    expect(SetSymbolSchema.safeParse({ ...SYMBOL, paths: [] }).success).toBe(false);
  });

  it('rejects a path without its fill rule, and a missing viewBox', () => {
    expect(SetSymbolSchema.safeParse({ ...SYMBOL, paths: [{ d: 'M0 0z' }] }).success).toBe(false);
    expect(SetSymbolSchema.safeParse({ ...SYMBOL, viewBox: null }).success).toBe(false);
  });

  it('accepts real path data: decimals, exponents, relative commands, line breaks', () => {
    const paths = [
      { d: 'M79.3 175.1c-25.4 2.4-49.9,11.6-60.6 22.7l-3.8 3.9\n6.8.7e-2z', evenOdd: false },
    ];

    expect(SetSymbolSchema.safeParse({ viewBox: '0 0 848.588 848.588', paths }).success).toBe(true);
  });

  it('rejects a viewBox that is not four numbers', () => {
    for (const viewBox of ['foo', '0 0 32', '0 0 32 32" onload="x']) {
      expect(SetSymbolSchema.safeParse({ ...SYMBOL, viewBox }).success).toBe(false);
    }
  });

  it('rejects path data holding anything but path commands', () => {
    for (const d of ['M0 0z"/><script>', 'M0 0\u0000z', 'url(#a)']) {
      expect(SetSymbolSchema.safeParse({ ...SYMBOL, paths: [{ d, evenOdd: false }] }).success).toBe(
        false
      );
    }
  });
});

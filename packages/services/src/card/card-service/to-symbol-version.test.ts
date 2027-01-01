import { describe, expect, it } from 'vitest';

import { toSymbolVersion } from './to-symbol-version.js';

const DSK = 'https://svgs.scryfall.io/sets/dsk.svg?1727668800';

describe('toSymbolVersion', () => {
  it('gives a short lowercase hex token, the same for the same address', () => {
    expect(toSymbolVersion(DSK)).toMatch(/^[0-9a-f]{12}$/);
    expect(toSymbolVersion(DSK)).toBe(toSymbolVersion(DSK));
  });

  it('changes when the address does, its version included', () => {
    const changed = 'https://svgs.scryfall.io/sets/dsk.svg?1730000000';

    expect(toSymbolVersion(changed)).not.toBe(toSymbolVersion(DSK));
  });

  it('gives none for an absent or blank address', () => {
    expect(toSymbolVersion(null)).toBeNull();
    expect(toSymbolVersion(undefined)).toBeNull();
    expect(toSymbolVersion('')).toBeNull();
  });
});

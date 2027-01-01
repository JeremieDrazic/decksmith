import { describe, expect, it } from 'vitest';

import { CardSetSchema } from './sets.js';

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

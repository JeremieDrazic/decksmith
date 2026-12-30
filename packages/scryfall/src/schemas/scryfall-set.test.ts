import { describe, expect, it } from 'vitest';

import { ScryfallSetSchema } from './scryfall-set.js';

const RAW = {
  object: 'set',
  code: 'dsc',
  name: 'Duskmourn Commander',
  set_type: 'commander',
  parent_set_code: 'dsk',
  released_at: '2024-09-27',
  icon_svg_uri: 'https://svgs.scryfall.io/sets/dsc.svg?1727064000',
  card_count: 401,
};

describe('ScryfallSetSchema', () => {
  it('keeps the fields we read and strips the rest', () => {
    expect(ScryfallSetSchema.parse(RAW)).toEqual({
      code: 'dsc',
      name: 'Duskmourn Commander',
      set_type: 'commander',
      parent_set_code: 'dsk',
      released_at: '2024-09-27',
      icon_svg_uri: 'https://svgs.scryfall.io/sets/dsc.svg?1727064000',
    });
  });

  it('accepts a main set without a parent or a release date', () => {
    const { parent_set_code: _parent, released_at: _released, ...main } = RAW;
    expect(ScryfallSetSchema.safeParse(main).success).toBe(true);
  });

  it('rejects a set without its icon or with a non-string type', () => {
    const { icon_svg_uri: _icon, ...withoutIcon } = RAW;
    expect(ScryfallSetSchema.safeParse(withoutIcon).success).toBe(false);
    expect(ScryfallSetSchema.safeParse({ ...RAW, set_type: 3 }).success).toBe(false);
  });
});

import { describe, expect, it } from 'vitest';

import { ScryfallSetListSchema } from './scryfall-set-list.js';

const SET = {
  code: 'dsk',
  name: 'Duskmourn: House of Horror',
  set_type: 'expansion',
  icon_svg_uri: 'https://svgs.scryfall.io/sets/dsk.svg',
};

describe('ScryfallSetListSchema', () => {
  it('parses a last page, without next_page', () => {
    const page = ScryfallSetListSchema.parse({ object: 'list', has_more: false, data: [SET] });
    expect(page.data).toHaveLength(1);
    expect(page.next_page).toBeUndefined();
  });

  it('parses a page that has more, with its next_page', () => {
    const next = 'https://api.scryfall.com/sets?page=2';
    expect(
      ScryfallSetListSchema.parse({ has_more: true, next_page: next, data: [] }).next_page
    ).toBe(next);
  });

  it('rejects a page whose set is invalid, or without has_more', () => {
    expect(
      ScryfallSetListSchema.safeParse({ has_more: false, data: [{ code: 'dsk' }] }).success
    ).toBe(false);
    expect(ScryfallSetListSchema.safeParse({ data: [SET] }).success).toBe(false);
  });
});

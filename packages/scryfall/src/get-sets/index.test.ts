import { afterEach, describe, expect, it, vi } from 'vitest';

import { getSets } from './index.js';

// Two raw Scryfall sets: a main set and its satellite (with its parent), as `GET /sets` returns them.
const MAIN = {
  object: 'set',
  code: 'DSK',
  name: 'Duskmourn: House of Horror',
  set_type: 'expansion',
  released_at: '2024-09-27',
  icon_svg_uri: 'https://svgs.scryfall.io/sets/dsk.svg?1727064000',
  card_count: 286,
};
const SATELLITE = {
  object: 'set',
  code: 'dsc',
  name: 'Duskmourn Commander',
  set_type: 'commander',
  parent_set_code: 'DSK',
  icon_svg_uri: 'https://svgs.scryfall.io/sets/dsc.svg?1727064000',
};

const page = (data: unknown[], next?: string) =>
  new Response(
    JSON.stringify({ object: 'list', has_more: next !== undefined, next_page: next, data })
  );

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('getSets', () => {
  it('normalises each set, lowercasing codes and keeping absent fields as null', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(page([MAIN, SATELLITE])));

    await expect(getSets()).resolves.toEqual([
      {
        code: 'dsk',
        name: 'Duskmourn: House of Horror',
        setType: 'expansion',
        parentSetCode: null,
        releasedAt: new Date('2024-09-27'),
        iconSourceUri: 'https://svgs.scryfall.io/sets/dsk.svg?1727064000',
      },
      {
        code: 'dsc',
        name: 'Duskmourn Commander',
        setType: 'commander',
        parentSetCode: 'dsk',
        releasedAt: null,
        iconSourceUri: 'https://svgs.scryfall.io/sets/dsc.svg?1727064000',
      },
    ]);
  });

  it('follows next_page while has_more is true', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(page([MAIN], 'https://api.scryfall.com/sets?page=2'))
      .mockResolvedValueOnce(page([SATELLITE]));
    vi.stubGlobal('fetch', fetchMock);

    const sets = await getSets();
    expect(sets.map((set) => set.code)).toEqual(['dsk', 'dsc']);
    expect(fetchMock).toHaveBeenLastCalledWith(
      'https://api.scryfall.com/sets?page=2',
      expect.anything()
    );
  });

  it('throws with the status when a response is not ok', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('busy', { status: 429 })));

    await expect(getSets()).rejects.toThrow('429');
  });

  it('throws when a page does not match the schema', async () => {
    const { name: _name, ...withoutName } = MAIN;
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(page([withoutName])));

    await expect(getSets()).rejects.toThrow();
  });
});

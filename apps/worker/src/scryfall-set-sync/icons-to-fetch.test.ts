import type { NormalizedSet } from '@decksmith/scryfall';
import { describe, expect, it } from 'vitest';

import { iconsToFetch } from './icons-to-fetch.js';
import type { StoredSetIcon } from './set-row.types.js';

function set(code: string, iconSourceUri: string): NormalizedSet {
  return {
    code,
    name: code,
    setType: 'expansion',
    parentSetCode: null,
    releasedAt: null,
    iconSourceUri,
  };
}

function stored(
  code: string,
  iconSourceUri: string | null,
  iconViewBox: string | null = '0 0 1 1'
): StoredSetIcon {
  return { code, iconSourceUri, iconViewBox, iconPaths: [] };
}

describe('iconsToFetch', () => {
  it('fetches every icon on a first run, once per distinct URI', () => {
    const sets = [
      set('dsk', 'https://x/dsk.svg?1'),
      set('pdsk', 'https://x/dsk.svg?1'),
      set('fdn', 'https://x/fdn.svg?1'),
    ];
    expect(iconsToFetch(sets, [])).toEqual(['https://x/dsk.svg?1', 'https://x/fdn.svg?1']);
  });

  it('skips an icon whose URI did not change', () => {
    expect(
      iconsToFetch([set('dsk', 'https://x/dsk.svg?1')], [stored('dsk', 'https://x/dsk.svg?1')])
    ).toEqual([]);
  });

  it('re-fetches when the cache-busting query changed', () => {
    expect(
      iconsToFetch([set('dsk', 'https://x/dsk.svg?2')], [stored('dsk', 'https://x/dsk.svg?1')])
    ).toEqual(['https://x/dsk.svg?2']);
  });

  it('retries a set whose previous fetch failed (no source URI or no icon stored)', () => {
    const sets = [set('dsk', 'https://x/dsk.svg?1'), set('fdn', 'https://x/fdn.svg?1')];
    const rows = [stored('dsk', null, null), stored('fdn', 'https://x/fdn.svg?1', null)];
    expect(iconsToFetch(sets, rows)).toEqual(['https://x/dsk.svg?1', 'https://x/fdn.svg?1']);
  });
});

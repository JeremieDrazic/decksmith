import type { NormalizedSet, SetIcon } from '@decksmith/scryfall';
import { describe, expect, it } from 'vitest';

import { buildSetRows } from './build-set-rows.js';
import type { StoredSetIcon } from './set-row.types.js';

const URI = 'https://x/dsk.svg?1';
const ICON: SetIcon = { viewBox: '0 0 32 32', paths: [{ d: 'M0 0h32v32z', evenOdd: false }] };

const DSK: NormalizedSet = {
  code: 'dsk',
  name: 'Duskmourn',
  setType: 'expansion',
  parentSetCode: null,
  releasedAt: new Date('2024-09-27T00:00:00Z'),
  iconSourceUri: URI,
};

describe('buildSetRows', () => {
  it('writes the icon fetched this run, with its source URI', () => {
    const [row] = buildSetRows([DSK], [], new Map([[URI, ICON]]));
    expect(row).toEqual({
      code: 'dsk',
      name: 'Duskmourn',
      setType: 'expansion',
      parentSetCode: null,
      releasedAt: DSK.releasedAt,
      iconViewBox: '0 0 32 32',
      iconPaths: ICON.paths,
      iconSourceUri: URI,
    });
  });

  it('keeps the stored icon when its URI did not change', () => {
    const stored: StoredSetIcon = {
      code: 'dsk',
      iconSourceUri: URI,
      iconViewBox: '0 0 32 32',
      iconPaths: ICON.paths,
    };
    const [row] = buildSetRows(
      [{ ...DSK, name: 'Duskmourn: House of Horror' }],
      [stored],
      new Map()
    );
    expect(row).toMatchObject({
      name: 'Duskmourn: House of Horror',
      iconViewBox: '0 0 32 32',
      iconSourceUri: URI,
    });
    expect(row?.iconPaths).toEqual(ICON.paths);
  });

  it('stores no icon and no source URI when the fetch failed, so the next run retries', () => {
    const [row] = buildSetRows([DSK], [], new Map([[URI, null]]));
    expect(row).toMatchObject({ iconViewBox: null, iconPaths: [], iconSourceUri: null });
  });

  it('gives a new set with nothing fetched an empty icon', () => {
    const [row] = buildSetRows([DSK], [], new Map());
    expect(row).toMatchObject({ iconViewBox: null, iconPaths: [], iconSourceUri: null });
  });
});

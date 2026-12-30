import { describe, expect, it, vi } from 'vitest';

const { findMany } = vi.hoisted(() => ({ findMany: vi.fn() }));
vi.mock('@decksmith/db', () => ({ prisma: { mtgSet: { findMany } } }));

import { readStoredIcons } from './read-stored-icons.js';

describe('readStoredIcons', () => {
  it('returns each stored set with its icon paths', async () => {
    const paths = [{ d: 'M0 0z', evenOdd: true }];
    findMany.mockResolvedValue([
      { code: 'dsk', iconSourceUri: 'u', iconViewBox: '0 0 1 1', iconPaths: paths },
    ]);
    expect(await readStoredIcons()).toEqual([
      { code: 'dsk', iconSourceUri: 'u', iconViewBox: '0 0 1 1', iconPaths: paths },
    ]);
  });

  it('reads a non-array icon_paths as no paths', async () => {
    findMany.mockResolvedValue([
      { code: 'dsk', iconSourceUri: null, iconViewBox: null, iconPaths: {} },
    ]);
    const [row] = await readStoredIcons();
    expect(row?.iconPaths).toEqual([]);
  });

  it('returns nothing for an empty table', async () => {
    findMany.mockResolvedValue([]);
    expect(await readStoredIcons()).toEqual([]);
  });
});

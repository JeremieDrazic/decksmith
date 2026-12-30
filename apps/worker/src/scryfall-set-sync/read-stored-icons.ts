import { prisma } from '@decksmith/db';
import type { SetIconPath } from '@decksmith/scryfall';

import type { StoredSetIcon } from './set-row.types.js';

/**
 * Reads back the icon state of every stored set, so the sync re-downloads only icons whose URI
 * changed. `icon_paths` is JSONB written only by this sync; anything that is not an array reads as
 * no paths.
 *
 * @returns One entry per row of `sets`
 */
export async function readStoredIcons(): Promise<StoredSetIcon[]> {
  const rows = await prisma.mtgSet.findMany({
    select: { code: true, iconSourceUri: true, iconViewBox: true, iconPaths: true },
  });
  return rows.map((row) => ({
    code: row.code,
    iconSourceUri: row.iconSourceUri,
    iconViewBox: row.iconViewBox,
    iconPaths: Array.isArray(row.iconPaths) ? (row.iconPaths as SetIconPath[]) : [],
  }));
}

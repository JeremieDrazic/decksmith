import type { NormalizedSet, SetIcon } from '@decksmith/scryfall';

import type { SetRow, StoredSetIcon } from './set-row.types.js';

/**
 * Builds the rows to upsert: each set's metadata, with its icon either freshly fetched this run, or
 * kept from the table when its URI did not change. A set whose icon could not be fetched or parsed
 * gets no icon and a `null` source URI, so the next run tries again (the UI shows the set code).
 *
 * Pure: the fetching happens before, keyed by URI.
 *
 * @param sets - Every set from Scryfall
 * @param stored - The icon state of the sets already in the table
 * @param fetched - The icons fetched this run, by URI; `null` when the fetch or parse failed
 * @returns One row per set, in the sets' order
 */
export function buildSetRows(
  sets: NormalizedSet[],
  stored: StoredSetIcon[],
  fetched: Map<string, SetIcon | null>
): SetRow[] {
  const current = new Map(stored.map((row) => [row.code, row]));
  return sets.map((set) => {
    const base = {
      code: set.code,
      name: set.name,
      setType: set.setType,
      parentSetCode: set.parentSetCode,
      releasedAt: set.releasedAt,
    };
    if (fetched.has(set.iconSourceUri)) {
      const icon = fetched.get(set.iconSourceUri) ?? null;
      return icon
        ? {
            ...base,
            iconViewBox: icon.viewBox,
            iconPaths: icon.paths,
            iconSourceUri: set.iconSourceUri,
          }
        : { ...base, iconViewBox: null, iconPaths: [], iconSourceUri: null };
    }
    const row = current.get(set.code);
    return {
      ...base,
      iconViewBox: row?.iconViewBox ?? null,
      iconPaths: row?.iconPaths ?? [],
      iconSourceUri: row?.iconSourceUri ?? null,
    };
  });
}

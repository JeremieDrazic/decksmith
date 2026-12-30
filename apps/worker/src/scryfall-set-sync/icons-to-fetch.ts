import type { NormalizedSet } from '@decksmith/scryfall';

import type { StoredSetIcon } from './set-row.types.js';

/**
 * The icon URIs this run must download: those of sets whose stored icon came from another URI, or
 * that have no stored icon yet. Scryfall's `icon_svg_uri` carries a cache-busting query that changes
 * with the icon, so an unchanged URI means an unchanged icon. Distinct: many satellite sets share
 * their main set's icon, so about a thousand sets need only a few hundred downloads on a first run,
 * and close to none on a daily one.
 *
 * @param sets - Every set from Scryfall
 * @param stored - The icon state of the sets already in the table
 * @returns The distinct URIs to fetch, in the sets' order
 */
export function iconsToFetch(sets: NormalizedSet[], stored: StoredSetIcon[]): string[] {
  const current = new Map(stored.map((row) => [row.code, row]));
  const uris = new Set<string>();
  for (const set of sets) {
    const row = current.get(set.code);
    const upToDate = row?.iconSourceUri === set.iconSourceUri && row.iconViewBox !== null;
    if (!upToDate) {
      uris.add(set.iconSourceUri);
    }
  }
  return [...uris];
}

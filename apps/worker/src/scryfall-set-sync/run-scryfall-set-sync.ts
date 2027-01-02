import { refreshCardVocabularies } from '@decksmith/db';
import { getSets } from '@decksmith/scryfall';

import { buildSetRows } from './build-set-rows.js';
import { bulkUpsertSets } from './bulk-upsert-sets.js';
import { fetchIcons } from './fetch-icons.js';
import { iconsToFetch } from './icons-to-fetch.js';
import { readStoredIcons } from './read-stored-icons.js';

/**
 * Syncs the `sets` reference table from Scryfall `/sets` (ADR-0036): every set's name, type,
 * parent and release date, and its icon as path data. Icons are re-downloaded only when their URI
 * changed. Runs before the card dump, every day, whether or not the dump changed (a set can be
 * announced before its cards). Idempotent: an upsert on the set code.
 *
 * The edition list the browser reads is precomputed with these details (`card_print_sets`,
 * ADR-0032), so it is recomputed here: on a day when the dump did not change, the card sync is
 * skipped and nothing else would carry a renamed set or a new symbol to the list.
 *
 * @returns The number of sets written and of icons downloaded
 */
export async function runScryfallSetSync(): Promise<{ sets: number; icons: number }> {
  const sets = await getSets();
  const stored = await readStoredIcons();
  const fetched = await fetchIcons(iconsToFetch(sets, stored));
  await bulkUpsertSets(buildSetRows(sets, stored, fetched));
  await refreshCardVocabularies();
  console.info(`[scryfall-set-sync] ${sets.length} sets, ${fetched.size} icons downloaded`);
  return { sets: sets.length, icons: fetched.size };
}

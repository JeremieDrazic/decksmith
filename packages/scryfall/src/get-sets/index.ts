import { ScryfallSetListSchema } from '../schemas/scryfall-set-list.js';
import type { ScryfallSet } from '../schemas/scryfall-set.js';
import type { NormalizedSet } from './normalized-set.types.js';

/** Scryfall's list of every set. */
const SETS_URL = 'https://api.scryfall.com/sets';

/**
 * Scryfall asks every request to identify itself and accept JSON — omitting the User-Agent risks
 * being throttled or blocked. See their API guidelines.
 */
const REQUEST_HEADERS = {
  'User-Agent': 'Decksmith/1.0 (+https://github.com/JeremieDrazic/decksmith)',
  Accept: 'application/json',
};

/** Maps one raw Scryfall set to our shape; codes are lowercased so they match `CardPrint.setCode`. */
function normalizeSet(raw: ScryfallSet): NormalizedSet {
  return {
    code: raw.code.toLowerCase(),
    name: raw.name,
    setType: raw.set_type,
    parentSetCode: raw.parent_set_code ? raw.parent_set_code.toLowerCase() : null,
    releasedAt: raw.released_at ? new Date(raw.released_at) : null,
    iconSourceUri: raw.icon_svg_uri,
  };
}

/**
 * Fetches every MTG set from Scryfall (`GET /sets`, following `next_page`), normalised for the
 * `sets` reference table (ADR-0036). A small payload (about a thousand sets), unlike the card dump.
 *
 * @returns Every set, in Scryfall's order (newest first)
 * @throws If a request fails (non-2xx status) or a page does not match the schema
 */
export async function getSets(): Promise<NormalizedSet[]> {
  const sets: NormalizedSet[] = [];
  let url: string | undefined = SETS_URL;
  while (url) {
    const res = await fetch(url, { headers: REQUEST_HEADERS });
    // fetch only rejects on network failure, never on an HTTP error status.
    if (!res.ok) {
      throw new Error(`Scryfall sets request failed: ${res.status} ${res.statusText}`);
    }
    const page = ScryfallSetListSchema.parse(await res.json());
    sets.push(...page.data.map(normalizeSet));
    url = page.has_more ? page.next_page : undefined;
  }
  return sets;
}

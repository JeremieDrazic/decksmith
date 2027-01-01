/**
 * Card sets contract — `GET /api/v1/cards/sets`.
 *
 * The distinct MTG sets cards have been printed in, feeding the set/edition filter
 * on the browse page, with their parent set, release date and symbol version (ADR-0036).
 * No pagination and no query params: the whole list is a few hundred entries,
 * fetched once and filtered client-side in a searchable select.
 *
 * @example
 * import { CardSetsResponseSchema } from '@decksmith/schema/card/sets';
 */

import { z } from 'zod';

import { DateSchema } from '../../primitives/common.js';

/**
 * One MTG set: its lowercase Scryfall code (the value sent back as `?sets=…`), a display name, and
 * what the `sets` reference table knows about it (ADR-0036). `name` falls back to the uppercased
 * code when no name is known, so a label is always present. The other fields are `null` for a set
 * the sets sync has not recorded yet.
 */
export const CardSetSchema = z.object({
  /** Lowercase set code, e.g. "lea" — the value used in the `?sets=` filter. */
  code: z.string().min(1),
  /** Human-readable set name, e.g. "Limited Edition Alpha". */
  name: z.string().min(1),
  /** Scryfall set type, e.g. "expansion", "promo", "commander". */
  setType: z.string().min(1).nullable(),
  /** Code of the parent set (a promo or token set under its main set), e.g. "dsk". */
  parentCode: z.string().min(1).nullable(),
  /** Release date, `YYYY-MM-DD`. */
  releasedAt: DateSchema.nullable(),
  /**
   * Version of the set symbol, or `null` when the set has none (the UI shows the code). An opaque
   * token that changes whenever the symbol does, so a client may keep a symbol for as long as its
   * version is the same. The list does not carry the symbols themselves: together they weigh
   * 1.7 MB, the rest of the list 0.13 MB (ADR-0036).
   */
  symbolVersion: z.string().min(1).nullable(),
});
export type CardSet = z.infer<typeof CardSetSchema>;

/** Card sets response — a flat list, newest-first; no pagination envelope. */
export const CardSetsResponseSchema = z.array(CardSetSchema);
export type CardSetsResponse = z.infer<typeof CardSetsResponseSchema>;

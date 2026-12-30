/**
 * Card sets contract — `GET /api/v1/cards/sets`.
 *
 * The distinct MTG sets cards have been printed in, feeding the set/edition filter
 * on the browse page, with their symbol, parent set and release date (ADR-0036).
 * No pagination and no query params: the whole list is a few hundred entries,
 * fetched once and filtered client-side in a searchable select.
 *
 * @example
 * import { CardSetsResponseSchema } from '@decksmith/schema/card/sets';
 */

import { z } from 'zod';

import { DateSchema } from '../../primitives/common.js';

/** One `<path>` of a set symbol: its path data and whether it fills with the even-odd rule. */
export const SetIconPathSchema = z.object({
  d: z.string().min(1),
  evenOdd: z.boolean(),
});

/**
 * A set symbol as data (ADR-0036): drawn as `<svg viewBox><path d fill-rule/></svg>` in the text
 * colour, never served as markup.
 */
export const SetIconSchema = z.object({
  /** SVG viewBox, four numbers, e.g. "0 0 32 32". */
  viewBox: z.string().min(1),
  paths: z.array(SetIconPathSchema).min(1),
});
export type SetIcon = z.infer<typeof SetIconSchema>;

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
  /** The set symbol, or `null` when it is not known (the UI shows the code). */
  icon: SetIconSchema.nullable(),
});
export type CardSet = z.infer<typeof CardSetSchema>;

/** Card sets response — a flat list, newest-first; no pagination envelope. */
export const CardSetsResponseSchema = z.array(CardSetSchema);
export type CardSetsResponse = z.infer<typeof CardSetsResponseSchema>;

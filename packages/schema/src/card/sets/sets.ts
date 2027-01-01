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

/** Four numbers: `min-x min-y width height`. */
const VIEW_BOX = /^-?[\d.]+(?:[\s,]+-?[\d.]+){3}$/;

/** SVG path data: its command letters, numbers and separators, and nothing else. */
const PATH_DATA = /^[MmLlHhVvCcSsQqTtAaZz\d\s,.eE+-]+$/;

/**
 * A set symbol as the sets sync stores it (ADR-0036): the SVG's viewBox and, per `<path>`, its
 * path data and whether it fills with the even-odd rule (the rule that makes inner shapes holes).
 * Data, never markup: a value that is not a viewBox or path data is refused, so a symbol that
 * passes can be drawn and kept. It is the response of `GET /api/v1/cards/sets/:code/symbol`: a
 * client draws its own `<svg>` from it, in the colour of its text.
 */
export const SetSymbolSchema = z.object({
  /** SVG viewBox, four numbers, e.g. "0 0 32 32". */
  viewBox: z.string().regex(VIEW_BOX),
  paths: z.array(z.object({ d: z.string().regex(PATH_DATA), evenOdd: z.boolean() })).min(1),
});
export type SetSymbol = z.infer<typeof SetSymbolSchema>;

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

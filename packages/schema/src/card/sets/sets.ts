/**
 * Card sets contract — `GET /api/v1/cards/sets`.
 *
 * The distinct MTG sets cards have been printed in, feeding the set/edition filter
 * on the browse page. No pagination and no query params: the whole list is a few
 * hundred entries, fetched once and filtered client-side in a searchable select.
 *
 * @example
 * import { CardSetsResponseSchema } from '@decksmith/schema/card/sets';
 */

import { z } from 'zod';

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
 * One MTG set: its lowercase Scryfall code (the value sent back as `?sets=…`) and a
 * display name. `name` falls back to the uppercased code when the sync has no set
 * name yet, so a label is always present for the UI.
 */
export const CardSetSchema = z.object({
  /** Lowercase set code, e.g. "lea" — the value used in the `?sets=` filter. */
  code: z.string().min(1),
  /** Human-readable set name, e.g. "Limited Edition Alpha". */
  name: z.string().min(1),
});
export type CardSet = z.infer<typeof CardSetSchema>;

/** Card sets response — a flat list, newest-first; no pagination envelope. */
export const CardSetsResponseSchema = z.array(CardSetSchema);
export type CardSetsResponse = z.infer<typeof CardSetsResponseSchema>;

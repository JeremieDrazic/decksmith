/**
 * Card keywords contract — `GET /api/v1/cards/keywords`.
 *
 * The distinct keyword abilities (Flying, Trample…) cards carry, feeding the keyword filter on
 * the browse page. No pagination and no query params: the whole vocabulary is a couple hundred
 * entries, fetched once and filtered client-side in a searchable select.
 *
 * The values are the raw English Scryfall keywords — the client sends them back verbatim as
 * `?keywords=…`. Localised display is deferred to the card-data localization epic.
 *
 * @example
 * import { CardKeywordsResponseSchema } from '@decksmith/schema/card/keywords';
 */

import { z } from 'zod';

/** Card keywords response — a flat, alphabetical list of keyword values; no pagination. */
export const CardKeywordsResponseSchema = z.array(z.string().min(1));
export type CardKeywordsResponse = z.infer<typeof CardKeywordsResponseSchema>;

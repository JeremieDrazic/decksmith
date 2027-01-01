import { z } from 'zod';

import { CardSortSchema, MatchOpSchema } from '@decksmith/schema/card/search';
import { ColorSchema, FormatSchema, RaritySchema } from '@decksmith/schema/primitives/enums';

/**
 * URL search-param contract for `/cards`. The URL is the single source of truth
 * for the browse state, so every field is reconstructable from the link alone.
 */
export const cardsSearchSchema = z.object({
  /** Full-text query. Short name in the URL (`?q=`), mapped to `query` for the API. */
  q: z.string().trim().min(1).optional(),
  /** Colour filter, e.g. `?colors=R,U` (array in the URL, CSV'd by the api-client). */
  colors: z.array(ColorSchema).optional(),
  /** Colour-identity filter (subset), e.g. `?identity=R,G` or `?identity=C` (colourless). */
  identity: z.array(ColorSchema).optional(),
  /** Rarity filter, e.g. `?rarities=rare,mythic`. */
  rarities: z.array(RaritySchema).optional(),
  /** Inclusive mana-value bounds, e.g. `?cmcMin=3&cmcMax=3` (exactly 3). */
  cmcMin: z.coerce.number().int().nonnegative().optional(),
  cmcMax: z.coerce.number().int().nonnegative().optional(),
  /** Format legality, e.g. `?formats=commander` — keeps cards legal in any of these. */
  formats: z.array(FormatSchema).optional(),
  /** Set/edition filter, e.g. `?sets=fdn` (array in the URL, CSV'd by the api-client). */
  sets: z.array(z.string().trim().min(1)).optional(),
  /** Finish filter, e.g. `?finishes=foil` (array in the URL, CSV'd by the api-client). */
  finishes: z.array(z.string().trim().min(1)).optional(),
  /** Card-type terms, e.g. `?cardType=legendary,creature` (array in the URL), per `cardTypeOp`. */
  cardType: z.array(z.string().trim().min(1)).optional(),
  /** Oracle-text query, e.g. `?oracle=draw a card` — one free-text substring (not a list). */
  oracle: z.string().trim().min(1).optional(),
  /** Keyword-ability filter, e.g. `?keywords=Flying,Trample` (array in the URL, CSV'd). */
  keywords: z.array(z.string().trim().min(1)).optional(),
  /** How keywords combine: `and` = all. Absent reads as any (OR); kept even below two keywords. */
  keywordsOp: MatchOpSchema.optional(),
  /** Card-type operator, written only as `or` (absent = and). */
  cardTypeOp: MatchOpSchema.optional(),
  /** Sort order. Absent = the service resolves the default (relevance if `q`, else newest). */
  sort: CardSortSchema.optional(),
  /** 1-based page number. Defaults to the first page. */
  page: z.coerce.number().int().min(1).default(1),
});

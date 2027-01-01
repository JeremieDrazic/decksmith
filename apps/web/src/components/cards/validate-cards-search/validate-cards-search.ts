import type { z } from 'zod';

import { CardSortSchema } from '@decksmith/schema/card/search';

import type { CardsSearch } from '../cards-search.types';
import { cardsSearchSchema } from '../cards-search-schema/cards-search-schema';

/**
 * Parses one search field in isolation, falling back to undefined when it is absent or
 * malformed. Field-by-field parsing is what lets one bad param drop only itself instead
 * of resetting the whole browse state.
 */
function parseField<S extends z.ZodType>(schema: S, value: unknown): z.infer<S> | undefined {
  const result = schema.safeParse(value);
  return result.success ? result.data : undefined;
}

/** Drops the repeated values of a multiple choice, keeping the first of each. */
function unique<T>(values: T[] | undefined): T[] | undefined {
  return values ? [...new Set(values)] : undefined;
}

/**
 * Validates and normalises the raw URL search params of `/cards` (the route's `validateSearch`).
 * Each field is parsed on its own, so a partly-malformed URL keeps its valid parts; two
 * normalisations then keep the URL, the UI and the API query in agreement:
 * - the multiple-choice arrays (rarity, finish, format, set/edition, keywords) are deduped, so a
 *   hand-edited `?sets=fdn&sets=fdn` cannot render two same-key chips or inflate the count of
 *   active filters;
 * - `sort=relevance` without a query cannot rank anything, so it is dropped (the service
 *   then applies its newest-first default), matching `resolveCardSort`.
 *
 * @param search - The raw search params, as the router parsed them from the URL.
 * @returns The browse state; a field that is absent or invalid is `undefined`, the page is 1.
 */
export function validateCardsSearch(search: Record<string, unknown>): CardsSearch {
  const shape = cardsSearchSchema.shape;
  const q = parseField(shape.q, search['q']);
  const sort = parseField(shape.sort, search['sort']);
  return {
    q,
    colors: parseField(shape.colors, search['colors']),
    identity: parseField(shape.identity, search['identity']),
    rarities: unique(parseField(shape.rarities, search['rarities'])),
    cmcMin: parseField(shape.cmcMin, search['cmcMin']),
    cmcMax: parseField(shape.cmcMax, search['cmcMax']),
    formats: unique(parseField(shape.formats, search['formats'])),
    sets: unique(parseField(shape.sets, search['sets'])),
    finishes: unique(parseField(shape.finishes, search['finishes'])),
    cardType: parseField(shape.cardType, search['cardType']),
    oracle: parseField(shape.oracle, search['oracle']),
    keywords: unique(parseField(shape.keywords, search['keywords'])),
    // Kept with any number of keywords: it can be set before picking, and acts from the second.
    keywordsOp: parseField(shape.keywordsOp, search['keywordsOp']),
    cardTypeOp: parseField(shape.cardTypeOp, search['cardTypeOp']),
    sort: sort === CardSortSchema.enum.relevance && q === undefined ? undefined : sort,
    page: parseField(shape.page, search['page']) ?? 1,
  };
}

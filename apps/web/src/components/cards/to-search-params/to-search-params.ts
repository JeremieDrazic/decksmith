import type { CardSearchQuery } from '@decksmith/schema/card/search';

import type { CardsSearch } from '../cards-search.types';
import { PAGE_SIZE } from '../page-size';

/**
 * Maps the validated URL search params of `/cards` onto the API's query contract: the loader and
 * the page build the same query from the same URL, so the server-rendered cache entry is the one
 * the page reads.
 *
 * @param search - The browse state from the URL.
 * @returns The card-search query, with the fixed page size.
 */
export function toSearchParams(search: CardsSearch): CardSearchQuery {
  return {
    query: search.q,
    colors: search.colors,
    identity: search.identity,
    rarities: search.rarities,
    cmcMin: search.cmcMin,
    cmcMax: search.cmcMax,
    formats: search.formats,
    sets: search.sets,
    finishes: search.finishes,
    cardType: search.cardType,
    oracle: search.oracle,
    keywords: search.keywords,
    keywordsOp: search.keywordsOp,
    cardTypeOp: search.cardTypeOp,
    sort: search.sort,
    page: search.page,
    limit: PAGE_SIZE,
  };
}

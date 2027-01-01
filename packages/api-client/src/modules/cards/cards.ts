import type { CardAutocompleteResponse } from '@decksmith/schema/card/autocomplete';
import type { CardPrint, CardPrintSort, CardWithPrints } from '@decksmith/schema/card/card-print';
import type { CardKeywordsResponse } from '@decksmith/schema/card/keywords';
import type { CardSearchQuery, CardSearchResponse } from '@decksmith/schema/card/search';
import type { CardSetsResponse, SetSymbol } from '@decksmith/schema/card/sets';
import { toQueryString } from '@decksmith/utils';

import type { Fetcher } from '../../fetcher/fetcher.js';

/**
 * Creates the cards module — all functions for the `/api/v1/cards` routes.
 *
 * These endpoints are public (MTG reference data), so no auth is required, but
 * the fetcher still sends cookies harmlessly.
 *
 * @param fetcher - Pre-configured fetch wrapper from `createFetcher`.
 */
export function createCardsModule(fetcher: Fetcher) {
  return {
    /**
     * Full-text card search with filters and pagination.
     *
     * @param query - Search query, filters, sort and pagination.
     * @returns A paginated page of card search results.
     */
    search: (query: CardSearchQuery): Promise<CardSearchResponse> =>
      fetcher({ method: 'GET', path: `/api/v1/cards/search${toQueryString(query)}` }),

    /**
     * Type-ahead card-name autocomplete (flat list, no pagination).
     *
     * @param query - Prefix/substring to complete (min 3 chars, enforced by the API).
     * @returns Up to a handful of lightweight card results.
     */
    autocomplete: (query: string): Promise<CardAutocompleteResponse> =>
      fetcher({ method: 'GET', path: `/api/v1/cards/autocomplete${toQueryString({ query })}` }),

    /**
     * Get a single card by its oracle ID, with every print and face.
     *
     * @param oracleId - The card's Scryfall oracle ID.
     */
    getCard: (oracleId: string): Promise<CardWithPrints> =>
      fetcher({ method: 'GET', path: `/api/v1/cards/${oracleId}` }),

    /**
     * Get all prints of a card (for the print-selection modal).
     *
     * @param oracleId - The card's Scryfall oracle ID.
     * @param sort - Print order (`date` | `name`). Defaults to the API's default when omitted.
     */
    getCardPrints: (oracleId: string, sort?: CardPrintSort): Promise<CardPrint[]> =>
      fetcher({
        method: 'GET',
        path: `/api/v1/cards/${oracleId}/prints${toQueryString({ sort })}`,
      }),

    /**
     * List the distinct sets cards have been printed in (for the set/edition
     * filter). A flat list, newest-first; no pagination.
     *
     * @returns Every set, with its type, parent, release date and symbol version.
     */
    getSets: (): Promise<CardSetsResponse> =>
      fetcher({ method: 'GET', path: '/api/v1/cards/sets' }),

    /**
     * Get the symbol of one set, as path data to draw (ADR-0036). The version is part of the
     * address: the API lets the browser keep the answer for ever, and a changed symbol has
     * another version, so another address.
     *
     * @param code - The set's code, e.g. "dsk".
     * @param version - The set's `symbolVersion`, from the sets list.
     * @returns The symbol's viewBox and paths.
     */
    getSetSymbol: (code: string, version: string): Promise<SetSymbol> =>
      fetcher({
        method: 'GET',
        path: `/api/v1/cards/sets/${encodeURIComponent(code)}/symbol${toQueryString({ v: version })}`,
      }),

    /**
     * List the distinct keyword abilities cards carry (for the keyword filter). A flat,
     * alphabetical list of raw Scryfall keyword values; no pagination.
     *
     * @returns Every distinct keyword, A→Z.
     */
    getKeywords: (): Promise<CardKeywordsResponse> =>
      fetcher({ method: 'GET', path: '/api/v1/cards/keywords' }),
  };
}

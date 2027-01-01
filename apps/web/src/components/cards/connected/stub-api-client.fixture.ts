import { createApiClient } from '@decksmith/api-client';
import type { CardSearchQuery, CardSearchResponse } from '@decksmith/schema/card/search';
import type { SetSymbol } from '@decksmith/schema/card/sets';
import { toPaginated } from '@decksmith/schema/primitives/pagination';
import { noop } from '@decksmith/utils';

import { SAMPLE_CARD_SETS } from '../card-sets.fixture';

/** The keyword vocabulary the stub API answers with. */
const SAMPLE_KEYWORDS = ['Flying', 'Trample', 'Haste'];

/** The one set code the stub API has no drawing for: a story can see a fetch that fails. */
const CODE_WITHOUT_DRAWING = 'nodraw';

/** The drawing the stub API answers with for any other set: a ring, whose hole needs the even-odd rule. */
const SAMPLE_SYMBOL: SetSymbol = {
  viewBox: '0 0 32 32',
  paths: [
    {
      d: 'M16 2a14 14 0 1 0 0 28a14 14 0 1 0 0-28zM16 9a7 7 0 1 1 0 14a7 7 0 1 1 0-14z',
      evenOdd: true,
    },
  ],
};

/** The result counts the stub API answers with: one for any colour filter, one without. */
const TOTAL_WITH_COLOURS = 42;
const TOTAL_UNFILTERED = 128;
/** A search for this colour never answers: a story can then look at the page while it loads. */
const NEVER_ANSWERED_COLOUR = 'G';

/**
 * An API client that answers from fixtures and never reaches a server: the two reference lists,
 * one drawing for every set symbol, and a search with no card and a total that depends on the colours asked for, so a story can
 * see the count follow the URL (and, for one colour, see a search that is still loading).
 */
export function createStubApiClient() {
  const client = createApiClient('http://story.invalid');
  return {
    ...client,
    cards: {
      ...client.cards,
      getSets: () => Promise.resolve(SAMPLE_CARD_SETS),
      getKeywords: () => Promise.resolve(SAMPLE_KEYWORDS),
      getSetSymbol: (code: string) =>
        code === CODE_WITHOUT_DRAWING
          ? Promise.reject(new Error('No drawing for this set'))
          : Promise.resolve(SAMPLE_SYMBOL),
      search: (query: CardSearchQuery): Promise<CardSearchResponse> =>
        query.colors?.includes(NEVER_ANSWERED_COLOUR)
          ? new Promise(noop)
          : Promise.resolve(
              toPaginated<CardSearchResponse['data'][number]>([], {
                total: query.colors?.length ? TOTAL_WITH_COLOURS : TOTAL_UNFILTERED,
                page: query.page,
                limit: query.limit,
              })
            ),
    },
  };
}

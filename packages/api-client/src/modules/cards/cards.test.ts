import { server } from '@decksmith/test-utils/server';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { createFetcher } from '../../fetcher/fetcher.js';
import { createCardsModule } from './cards.js';

const BASE_URL = 'http://localhost:3000';
const cards = createCardsModule(createFetcher(BASE_URL));

const ORACLE_ID = '11111111-1111-4111-8111-111111111111';

const searchResult = {
  oracleId: ORACLE_ID,
  name: 'Lightning Bolt',
  manaCost: '{R}',
  typeLine: 'Instant',
  colors: ['R'],
  cmc: 1,
  imageUrl: 'https://cards.example/bolt.jpg',
};

describe('cards.search', () => {
  it('serialises the query into the URL and returns the paginated page', async () => {
    let capturedUrl = '';
    server.use(
      http.get(`${BASE_URL}/api/v1/cards/search`, ({ request }) => {
        capturedUrl = request.url;
        return HttpResponse.json({ data: [searchResult], total: 1, page: 1, limit: 20 });
      })
    );

    const result = await cards.search({
      query: 'bolt',
      colors: ['R', 'U'],
      page: 1,
      limit: 20,
    });

    const url = new URL(capturedUrl);
    expect(url.searchParams.get('query')).toBe('bolt');
    expect(url.searchParams.get('colors')).toBe('R,U');
    expect(result.total).toBe(1);
    expect(result.data[0]?.name).toBe('Lightning Bolt');
  });
});

describe('cards.autocomplete', () => {
  it('sends the query param and returns a flat array', async () => {
    let capturedUrl = '';
    server.use(
      http.get(`${BASE_URL}/api/v1/cards/autocomplete`, ({ request }) => {
        capturedUrl = request.url;
        return HttpResponse.json([searchResult]);
      })
    );

    const result = await cards.autocomplete('bol');

    expect(new URL(capturedUrl).searchParams.get('query')).toBe('bol');
    expect(result).toHaveLength(1);
  });
});

describe('cards.getCard', () => {
  it('fetches the card detail at the correct path', async () => {
    server.use(
      http.get(`${BASE_URL}/api/v1/cards/${ORACLE_ID}`, () =>
        HttpResponse.json({ oracleId: ORACLE_ID, name: 'Lightning Bolt' })
      )
    );

    const result = await cards.getCard(ORACLE_ID);

    expect(result.oracleId).toBe(ORACLE_ID);
  });
});

describe('cards.getCardPrints', () => {
  it('appends the sort param when provided', async () => {
    let capturedUrl = '';
    server.use(
      http.get(`${BASE_URL}/api/v1/cards/${ORACLE_ID}/prints`, ({ request }) => {
        capturedUrl = request.url;
        return HttpResponse.json([]);
      })
    );

    await cards.getCardPrints(ORACLE_ID, 'name');

    expect(new URL(capturedUrl).searchParams.get('sort')).toBe('name');
  });

  it('omits the sort param when not provided', async () => {
    let capturedUrl = '';
    server.use(
      http.get(`${BASE_URL}/api/v1/cards/${ORACLE_ID}/prints`, ({ request }) => {
        capturedUrl = request.url;
        return HttpResponse.json([]);
      })
    );

    await cards.getCardPrints(ORACLE_ID);

    expect(new URL(capturedUrl).searchParams.has('sort')).toBe(false);
  });
});

describe('cards.getSets', () => {
  it('fetches the sets list and returns the flat array', async () => {
    server.use(
      http.get(`${BASE_URL}/api/v1/cards/sets`, () =>
        HttpResponse.json([
          { code: 'm11', name: 'Magic 2011' },
          { code: 'lea', name: 'Limited Edition Alpha' },
        ])
      )
    );

    const result = await cards.getSets();

    expect(result).toHaveLength(2);
    expect(result[0]).toEqual({ code: 'm11', name: 'Magic 2011' });
  });
});

describe('cards.getSetSymbol', () => {
  const SYMBOL = { viewBox: '0 0 32 32', paths: [{ d: 'M0 0h32v32z', evenOdd: true }] };

  it('asks for the symbol at the address of its version', async () => {
    let asked = '';
    server.use(
      http.get(`${BASE_URL}/api/v1/cards/sets/dsk/symbol`, ({ request }) => {
        asked = new URL(request.url).search;
        return HttpResponse.json(SYMBOL);
      })
    );

    const result = await cards.getSetSymbol('dsk', '3f2a9c1b07de');

    expect(result).toEqual(SYMBOL);
    expect(asked).toBe('?v=3f2a9c1b07de');
  });

  it('keeps a code that is not a plain word inside its path segment', async () => {
    let asked = '';
    server.use(
      http.get(`${BASE_URL}/api/v1/cards/sets/:code/symbol`, ({ request }) => {
        asked = new URL(request.url).pathname;
        return HttpResponse.json(SYMBOL);
      })
    );

    await cards.getSetSymbol('a/b', '3f2a9c1b07de');

    expect(asked).toBe('/api/v1/cards/sets/a%2Fb/symbol');
  });

  it('rejects with the API error code when the set has no symbol', async () => {
    server.use(
      http.get(`${BASE_URL}/api/v1/cards/sets/zzz/symbol`, () =>
        HttpResponse.json(
          { statusCode: 404, code: 'SET_SYMBOL_NOT_FOUND', message: 'Set symbol not found' },
          { status: 404 }
        )
      )
    );

    await expect(cards.getSetSymbol('zzz', '3f2a9c1b07de')).rejects.toMatchObject({
      code: 'SET_SYMBOL_NOT_FOUND',
    });
  });
});

describe('cards.getKeywords', () => {
  it('fetches the keywords list and returns the flat array', async () => {
    server.use(
      http.get(`${BASE_URL}/api/v1/cards/keywords`, () => HttpResponse.json(['Flying', 'Trample']))
    );

    const result = await cards.getKeywords();

    expect(result).toEqual(['Flying', 'Trample']);
  });
});

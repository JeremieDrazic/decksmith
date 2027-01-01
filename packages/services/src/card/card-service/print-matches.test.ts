import { describe, expect, it, vi } from 'vitest';

vi.mock('@decksmith/db', () => import('../../__mocks__/db.js'));

import { printMatches } from './print-matches.js';

/** The SQL text and the bound values of each predicate, as the mocked `Prisma.sql` keeps them. */
function read(params: Parameters<typeof printMatches>[0]) {
  return printMatches(params).map((predicate) => {
    const { strings, values } = predicate as unknown as { strings: string[]; values: unknown[] };
    return { text: strings.join('?'), values };
  });
}

describe('printMatches', () => {
  it('gives one predicate per print-level filter, edition first, then rarity, then finish', () => {
    expect(read({ finishes: ['foil'], rarities: ['mythic'], sets: ['lrw', 'dsk'] })).toEqual([
      { text: 'p.set_code = ANY(?::text[])', values: [['lrw', 'dsk']] },
      { text: 'p.rarity = ANY(?::text[])', values: [['mythic']] },
      { text: 'p.finishes && ?::text[]', values: [['foil']] },
    ]);
  });

  it('gives nothing when no print-level filter is active', () => {
    expect(read({})).toEqual([]);
  });

  it('ignores a filter given as an empty list', () => {
    expect(read({ sets: [], rarities: ['rare'], finishes: [] })).toEqual([
      { text: 'p.rarity = ANY(?::text[])', values: [['rare']] },
    ]);
  });
});

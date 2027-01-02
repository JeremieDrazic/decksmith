import { describe, expect, it, vi } from 'vitest';

vi.mock('@decksmith/db', () => import('../../__mocks__/db.js'));

import { buildPrintOrder } from './build-print-order.js';

/** The order as text: the mocked `Prisma.join` keeps its fragments, the mocked `Prisma.sql` theirs. */
function read(params: Parameters<typeof buildPrintOrder>[0]): string {
  return JSON.stringify(buildPrintOrder(params));
}

const NEWEST_FIRST = 'p.released_at DESC NULLS LAST, p.id';

describe('buildPrintOrder', () => {
  it('orders by newest print alone when no print-level filter is active', () => {
    const order = read({});

    expect(order).toContain(NEWEST_FIRST);
    expect(order).not.toContain('IS TRUE DESC');
  });

  it('puts a print of a filtered edition before the newest one', () => {
    const order = read({ sets: ['lrw'] });

    expect(order).toContain('p.set_code = ANY(');
    expect(order.indexOf(') IS TRUE DESC')).toBeLessThan(order.indexOf(NEWEST_FIRST));
  });

  it('puts first a print that meets each of several filters, and ignores an empty one', () => {
    const order = read({ sets: [], rarities: ['rare'], finishes: ['foil'] });

    expect(order).not.toContain('p.set_code = ANY(');
    expect(order).toContain('p.rarity = ANY(');
    expect(order).toContain('p.finishes && ');
    expect(order.match(/IS TRUE DESC/g)).toHaveLength(2);
  });
});

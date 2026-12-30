import { describe, expect, it, vi } from 'vitest';

// Prisma.sql / Prisma.join replaced by plain recorders: the test reads the values each row binds.
const { executeRaw } = vi.hoisted(() => ({ executeRaw: vi.fn() }));
vi.mock('@decksmith/db', () => ({
  Prisma: {
    sql: (_strings: TemplateStringsArray, ...values: unknown[]) => ({ values }),
    join: (items: unknown[]) => ({ items }),
  },
  prisma: { $executeRaw: executeRaw },
}));

import { bulkUpsertSets } from './bulk-upsert-sets.js';
import type { SetRow } from './set-row.types.js';

const ROW: SetRow = {
  code: 'dsk',
  name: 'Duskmourn',
  setType: 'expansion',
  parentSetCode: null,
  releasedAt: null,
  iconViewBox: '0 0 1 1',
  iconPaths: [{ d: 'M0 0z', evenOdd: true }],
  iconSourceUri: 'u',
};

type Joined = { items: { values: unknown[] }[] };

describe('bulkUpsertSets', () => {
  it('writes every row in one statement, binding the paths as JSON text', async () => {
    executeRaw.mockClear();
    await bulkUpsertSets([ROW, { ...ROW, code: 'fdn' }]);
    expect(executeRaw).toHaveBeenCalledTimes(1);
    const joined = executeRaw.mock.calls[0]?.[1] as Joined;
    expect(joined.items.map((row) => row.values[0])).toEqual(['dsk', 'fdn']);
    expect(joined.items[0]?.values).toEqual([
      'dsk',
      'Duskmourn',
      'expansion',
      null,
      null,
      '0 0 1 1',
      JSON.stringify(ROW.iconPaths),
      'u',
    ]);
  });

  it('skips the query when there is nothing to write', async () => {
    executeRaw.mockClear();
    await bulkUpsertSets([]);
    expect(executeRaw).not.toHaveBeenCalled();
  });
});

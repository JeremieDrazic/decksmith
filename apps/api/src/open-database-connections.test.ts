import { describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ queryRaw: vi.fn(), disconnect: vi.fn() }));
vi.mock('@decksmith/db', () => ({
  POOL_SIZE: { max: 5, keptOpen: 3 },
  prisma: { $queryRaw: mocks.queryRaw, $disconnect: mocks.disconnect },
}));

import { openDatabaseConnections } from './open-database-connections.js';

describe('openDatabaseConnections', () => {
  it('runs one query per kept connection, all at the same time', async () => {
    let running = 0;
    let mostAtOnce = 0;
    mocks.queryRaw.mockImplementation(async () => {
      running += 1;
      mostAtOnce = Math.max(mostAtOnce, running);
      await Promise.resolve();
      running -= 1;
      return [];
    });
    const onFailure = vi.fn();

    await openDatabaseConnections(onFailure);

    expect(mocks.queryRaw).toHaveBeenCalledTimes(3);
    // One after the other, a pool would serve the three with a single connection.
    expect(mostAtOnce).toBe(3);
    expect(onFailure).not.toHaveBeenCalled();
  });

  it('reports an unreachable database and does not throw', async () => {
    const down = new Error('connect ECONNREFUSED');
    mocks.queryRaw.mockReset().mockRejectedValue(down);
    const onFailure = vi.fn();

    await expect(openDatabaseConnections(onFailure)).resolves.toBeTypeOf('function');
    expect(onFailure).toHaveBeenCalledWith(down);
  });

  it('returns what closes the connections, and closes nothing by itself', async () => {
    mocks.queryRaw.mockReset().mockResolvedValue([]);

    const close = await openDatabaseConnections(vi.fn());
    expect(mocks.disconnect).not.toHaveBeenCalled();

    await close();
    expect(mocks.disconnect).toHaveBeenCalledOnce();
  });

  it('reports once when only some of the connections fail', async () => {
    const down = new Error('too many clients');
    mocks.queryRaw.mockReset().mockResolvedValueOnce([]).mockRejectedValueOnce(down);
    mocks.queryRaw.mockResolvedValue([]);
    const onFailure = vi.fn();

    await openDatabaseConnections(onFailure);

    expect(onFailure).toHaveBeenCalledExactlyOnceWith(down);
  });
});

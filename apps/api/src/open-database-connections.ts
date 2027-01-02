import { POOL_SIZE, prisma } from '@decksmith/db';

/**
 * Opens the database connections the pool then keeps open (`POOL_SIZE.keptOpen`), before the
 * server takes traffic. Opening one costs 100 to 400 ms in production (TCP, TLS and the pooler's
 * sign-in); without this the first requests after a start pay it, each its own.
 *
 * The queries run at the same time on purpose: a pool opens a connection only when every one it
 * holds is busy, so three queries one after the other would reuse a single connection.
 *
 * Never throws. The API starts without its database (the health check and the routes that do not
 * read it still answer), and a request opens its connection as before.
 *
 * The entry file must not import `@decksmith/db` itself: that module reads `DATABASE_URL` when it
 * loads, and only `config.js`, imported before this file, has read `.env` by then.
 *
 * @param onFailure - Called with the error when the database cannot be reached
 * @returns The function that closes every connection, for the shutdown
 */
export async function openDatabaseConnections(
  onFailure: (error: unknown) => void
): Promise<() => Promise<void>> {
  try {
    await Promise.all(Array.from({ length: POOL_SIZE.keptOpen }, () => prisma.$queryRaw`SELECT 1`));
  } catch (error) {
    onFailure(error);
  }

  return () => prisma.$disconnect();
}

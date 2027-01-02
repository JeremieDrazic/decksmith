import { prisma } from '@decksmith/db';

/** What one call cost the database. */
export type QueryCost = {
  /** The statements it ran on the application's tables: one round trip each. */
  statements: number;
  /** The pages (8 kB blocks) those statements read, from memory or from disk. */
  pages: number;
};

/**
 * The tables a measure counts. Anything else (the database's own catalogs, another tool's tables)
 * is not the application's work.
 */
const APPLICATION_TABLES = String.raw`\m(cards|card_prints|card_faces|sets|card_print_sets|card_keyword_counts)\M`;

/**
 * Runs `work` and asks the database what it did meanwhile: how many statements on the
 * application's tables, and how many pages they read. Pages, not milliseconds: a query's duration
 * depends on the machine and on what is in memory, the pages it reads do not
 * (`apps/docs/agents/backend-performance.md`, rule 2).
 *
 * Reads `pg_stat_statements`, the database's own record of every statement, so it sees raw SQL and
 * Prisma model queries alike. It counts the whole database, not one session: another client on the
 * same tables at the same moment is counted too. The integration tests run one file at a time, and
 * CI's database has no other client.
 *
 * @param work - The call to measure
 * @returns The statements it ran and the pages they read
 * @throws When the database does not load `pg_stat_statements`
 */
export async function measureQueries(work: () => Promise<unknown>): Promise<QueryCost> {
  await prisma.$executeRaw`SELECT pg_stat_statements_reset()`;
  await work();

  const [cost] = await prisma.$queryRaw<[QueryCost]>`
    SELECT
      coalesce(sum(calls), 0)::integer AS statements,
      coalesce(sum(shared_blks_hit + shared_blks_read), 0)::integer AS pages
    FROM pg_stat_statements
    WHERE query ~* ${APPLICATION_TABLES}
      AND query !~* 'pg_stat_statements'
  `;
  return cost;
}

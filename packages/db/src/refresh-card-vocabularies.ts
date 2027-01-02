import { prisma } from './client.js';

/**
 * Recomputes what the card browser reads precomputed: the editions that have prints, with what the
 * `sets` table says of each (`card_print_sets`), the keywords with their card counts
 * (`card_keyword_counts`), and the number of cards in the catalog (`card_catalog_totals`).
 *
 * All are materialized views (ADR-0032): the stored result of an aggregate over all prints and
 * all cards, which a request then reads in place of the tables. They only change when this runs,
 * so **whatever writes cards, prints or sets calls it afterwards**: the worker after the sets sync
 * and at the end of the card sync, and a test fixture after it seeds or cleans its rows. Without
 * it the lists and the total stay as they were.
 *
 * `CONCURRENTLY` keeps the previous content readable while the new one is computed, so a request
 * never waits for a refresh. Only the views' owner may refresh them: the caller connects with the
 * role that ran the migration (one `DATABASE_URL` for the migration, the API and the worker).
 */
export async function refreshCardVocabularies(): Promise<void> {
  await prisma.$executeRaw`REFRESH MATERIALIZED VIEW CONCURRENTLY card_print_sets`;
  await prisma.$executeRaw`REFRESH MATERIALIZED VIEW CONCURRENTLY card_keyword_counts`;
  await prisma.$executeRaw`REFRESH MATERIALIZED VIEW CONCURRENTLY card_catalog_totals`;
}

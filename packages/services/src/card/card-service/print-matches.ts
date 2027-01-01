import { Prisma } from '@decksmith/db';
import type { CardSearchQuery } from '@decksmith/schema/card/search';

/**
 * The search filters that belong to a print, not to a card, each as a predicate on one
 * `card_prints` row aliased `p`: its edition, its rarity, its finish.
 *
 * The search is by card (ADR-0032), so it needs them twice: to require one print that meets all
 * of them together, and to display that print. They come in the order that decides between two
 * prints: edition first, then rarity, then finish.
 *
 * @param params - The search query; only its print-level filters are read
 * @returns One predicate per active print-level filter, none when there is none
 */
export function printMatches(
  params: Pick<CardSearchQuery, 'sets' | 'rarities' | 'finishes'>
): Prisma.Sql[] {
  const matches: Prisma.Sql[] = [];
  if (params.sets?.length) {
    matches.push(Prisma.sql`p.set_code = ANY(${params.sets}::text[])`);
  }
  if (params.rarities?.length) {
    matches.push(Prisma.sql`p.rarity = ANY(${params.rarities}::text[])`);
  }
  if (params.finishes?.length) {
    matches.push(Prisma.sql`p.finishes && ${params.finishes}::text[]`);
  }
  return matches;
}

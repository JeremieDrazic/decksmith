import { Prisma } from '@decksmith/db';
import type { CardSearchQuery } from '@decksmith/schema/card/search';

import { printMatches } from './print-matches.js';

/**
 * Orders a card's prints (`card_prints p`) to pick the one a search row displays: the most recent.
 *
 * Edition, rarity and finish belong to a print, so with one of these filters a print that matches
 * it comes first: without this a search for Lorwyn (2007) showed each card under its latest
 * reprint, in another edition and at that reprint's price. With several, the search's WHERE
 * has kept only the cards with one print that meets them all, and that print sorts first here.
 * `IS TRUE` because a comparison with NULL is NULL, which sorts before `true`.
 *
 * @param params - The search query; only its print-level filters are read
 * @returns The ORDER BY fragment of the displayed-print subquery
 */
export function buildPrintOrder(
  params: Pick<CardSearchQuery, 'sets' | 'rarities' | 'finishes'>
): Prisma.Sql {
  const matchesFirst = printMatches(params).map((match) => Prisma.sql`(${match}) IS TRUE DESC`);
  return Prisma.join([...matchesFirst, Prisma.sql`p.released_at DESC NULLS LAST, p.id`], ', ');
}

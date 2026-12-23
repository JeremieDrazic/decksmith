import { CardSortSchema, type CardSort } from '@decksmith/schema/card/search';

/**
 * The sort the API actually applies, mirrored in the UI so the control shows the real
 * order instead of guessing. An explicit sort wins — except `relevance` without a
 * query, which cannot rank anything and falls back to the default. With no usable
 * sort, `relevance` ranks the query text when one is present, otherwise newest-first
 * (`released`), which surfaces recent sets on the default browse view.
 *
 * Mirrors the service's `resolveSort` (packages/services, `card-service`); the two must
 * stay in sync. Removing the duplication via a shared schema helper is a follow-up
 * (the service cannot be imported from `apps/web`).
 *
 * @param requested - The sort in the URL, or undefined.
 * @param hasQuery - Whether a text query is active (gates `relevance`).
 * @returns The effective sort criterion.
 */
export function resolveCardSort(requested: CardSort | undefined, hasQuery: boolean): CardSort {
  if (requested !== undefined && (requested !== CardSortSchema.enum.relevance || hasQuery)) {
    return requested;
  }
  return hasQuery ? CardSortSchema.enum.relevance : CardSortSchema.enum.released;
}

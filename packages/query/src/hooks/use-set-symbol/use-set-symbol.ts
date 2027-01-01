import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import type { SetSymbol } from '@decksmith/schema/card/sets';

import { useApiClient } from '../../context/context.js';

/**
 * The symbol of one set, as path data to draw (ADR-0036).
 *
 * A symbol never changes under its version, so it is fetched once and kept for the life of the
 * page (`staleTime` and `gcTime` without end): a row scrolled out of a long list and back shows its
 * symbol at once. All the symbols together weigh well under a megabyte. A set without a symbol
 * (`version` is `null`) asks for nothing. A failed request is not retried and its failure is kept
 * too (`retryOnMount: false`): the caller shows the set code instead, and a row that comes back
 * into view does not ask again, which would blank its square each time. The query's defaults still
 * ask again when the window regains focus or the network comes back.
 *
 * @param code - The set's code, e.g. "dsk"
 * @param version - The set's `symbolVersion` from the sets list, or `null` when it has no symbol
 * @returns The query: `data` is the symbol once it is there
 */
export function useSetSymbol(code: string, version: string | null): UseQueryResult<SetSymbol> {
  const client = useApiClient();

  return useQuery({
    queryKey: ['cards', 'sets', 'symbol', code, version],
    queryFn: () => client.cards.getSetSymbol(code, version ?? ''),
    enabled: version !== null,
    staleTime: Infinity,
    gcTime: Infinity,
    retry: false,
    retryOnMount: false,
  });
}

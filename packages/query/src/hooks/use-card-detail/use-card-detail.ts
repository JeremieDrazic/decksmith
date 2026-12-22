import { useQuery } from '@tanstack/react-query';
import { useApiClient } from '../../context/context.js';

/** Fetch one oracle card with its printing-specific data over the API. */
export function useCardDetail(oracleId: string) {
  const client = useApiClient();
  return useQuery({
    queryKey: ['cards', 'detail', oracleId],
    queryFn: () => client.cards.getCard(oracleId),
  });
}

import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { UpdatePreferencesInput } from '@decksmith/schema/user/preferences';
import { useApiClient } from '../../context/context.js';
import { userPreferencesKeys } from '../use-user-preferences/use-user-preferences.js';

/** Persist account preferences and update all subscribers only after the API confirms the save. */
export function useUpdateUserPreferences(userId: string) {
  const client = useApiClient();
  const cache = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdatePreferencesInput) =>
      client.users.updateUserPreferences(userId, input),
    onSuccess: (preferences) => {
      cache.setQueryData(userPreferencesKeys.detail(userId), preferences);
    },
  });
}

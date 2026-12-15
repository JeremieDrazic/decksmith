import { useEffect } from 'react';

/**
 * Writes a value out of React — a cookie, `localStorage`, any external store — whenever it
 * changes, but only once the client has hydrated. Skipping writes until hydration keeps the
 * server render authoritative for the first paint: the server seeds the value, the client
 * measures the real one, and only then does it persist, so a returning visitor's next request
 * is already right and there is no flash.
 *
 * This is the one case the effect decision ladder (coding-rules.md) reserves an effect for:
 * synchronising with something outside React. There is no render-time or event-time hook for
 * "the measured viewport changed", so it has to be an effect — named, tested, here.
 *
 * @param value - The current value to persist.
 * @param persist - The side-effecting writer. Must be stable across renders (a module-level
 *   function or a `useCallback`), or it re-runs the effect every render.
 * @param isHydrated - Whether the client has hydrated. Writes are skipped until it is true.
 */
export function usePersistWhenHydrated<T>(
  value: T,
  persist: (value: T) => void,
  isHydrated: boolean
): void {
  useEffect(() => {
    if (isHydrated) persist(value);
  }, [isHydrated, persist, value]);
}

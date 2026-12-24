import { useCallback, useEffect, useRef } from 'react';

/**
 * A stable debounced wrapper around `callback`: each call resets a timer, and only the last
 * call within a `delayMs` quiet window actually runs. Use it to apply a live text input
 * (a filter typed character by character) without one navigation/request per keystroke.
 *
 * The callback is read through a ref, so the returned function keeps a stable identity across
 * renders (a consumer can depend on it without re-subscribing) while always calling the latest
 * closure. The pending timer is cleared on unmount.
 *
 * This is a genuine effect (the one at the bottom of the rung ladder): a timer is state that
 * lives outside React with no render-time or event-time source for "the quiet window elapsed",
 * so the unmount cleanup synchronises it.
 *
 * @param callback - The function to run once the quiet window elapses.
 * @param delayMs - The quiet window in milliseconds.
 * @returns A debounced function with the same arguments as `callback`.
 */
export function useDebouncedCallback<Args extends unknown[]>(
  callback: (...args: Args) => void,
  delayMs: number
): (...args: Args) => void {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }
    },
    []
  );

  return useCallback(
    (...args: Args) => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }
      timerRef.current = setTimeout(() => callbackRef.current(...args), delayMs);
    },
    [delayMs]
  );
}

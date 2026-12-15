import { useEffect, useState } from 'react';

/**
 * Reads the computed value of a design-token CSS custom property (`--<token>` or
 * `--color-<token>`) off `<html>`, and keeps it in sync when the theme class flips.
 *
 * It has to be an effect: the value lives in the DOM's computed style, outside React, and
 * changes when `document.documentElement`'s `class` changes (theme toggle) — there is no
 * render-time or event-time source for it. A `MutationObserver` on the class attribute is the
 * "sync with something outside React" case the decision ladder (coding-rules.md) allows.
 *
 * SSR-safe: returns an empty string until the first client effect runs.
 *
 * @param token - The token name without the `--` prefix, e.g. `accent`, `bg`, `accent-text`.
 * @returns The resolved CSS value, or an empty string before the first read.
 */
export function useTokenValue(token: string): string {
  const [value, setValue] = useState('');

  useEffect(() => {
    function read() {
      const style = getComputedStyle(document.documentElement);
      const resolved =
        style.getPropertyValue(`--${token}`).trim() ||
        style.getPropertyValue(`--color-${token}`).trim();
      setValue(resolved);
    }

    read();

    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    return () => observer.disconnect();
  }, [token]);

  return value;
}

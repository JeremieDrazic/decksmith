import { useSetSymbol } from '@decksmith/query';
import { SetSymbol, type SetSymbolProps } from '@decksmith/web-ui';

/**
 * An edition's symbol, connected: it fetches its own drawing and hands it to {@link SetSymbol},
 * which stays a brick of the design system and reads no source (coding-rules.md § Connected
 * components, rule 5).
 *
 * The sets list gives a version per edition, not the drawings: each symbol shown asks for its
 * own, once (ADR-0036). While it is on the way the square is empty; an edition without a symbol,
 * or whose symbol could not be fetched, shows its code. Decorative: the edition is always named
 * beside it.
 *
 * @param code - The edition's code, e.g. "dsk".
 * @param version - Its `symbolVersion` from the sets list, or `null` when it has no symbol.
 * @param size - Square size, from the shared icon scale.
 * @param fallback - What stands in for a symbol that cannot be drawn: the edition's code
 *   (default), or nothing where the code is already written beside it (a filter chip).
 */
export function ConnectedSetSymbol({
  code,
  version,
  size,
  fallback = 'code',
}: {
  code: string;
  version: string | null;
  size?: SetSymbolProps['size'];
  fallback?: 'code' | 'none';
}) {
  const { data, isPending } = useSetSymbol(code, version);
  // A query that asks for nothing (no version) is "pending" for ever: only a real fetch counts.
  const pending = version !== null && isPending;

  if (!data && !pending && fallback === 'none') return null;

  return <SetSymbol icon={data ?? null} pending={pending} code={code} size={size} />;
}

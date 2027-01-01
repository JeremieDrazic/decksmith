import { createHash } from 'node:crypto';

/**
 * The way a stored symbol is parsed by the sync and drawn by the API. A client keeps a symbol for
 * ever under its version, so a change to either (another attribute, another way to read a path)
 * must change every version: raise this number with it.
 */
const SYMBOL_DRAWING = '1';

/** Length of a symbol version: enough hex digits of the digest to tell two symbols apart. */
const SYMBOL_VERSION_LENGTH = 12;

/**
 * The version of a set's stored symbol, or `null` when it has none. The sets sync records
 * `icon_source_uri` (Scryfall's own versioned address of the icon) only with a symbol it could
 * parse, and fetches a symbol again only when that address changes: the address therefore says
 * both whether there is a symbol and which one. It is hashed, with {@link SYMBOL_DRAWING}, so the
 * contract carries a short opaque token and not a provider's URL.
 *
 * @param iconSourceUri - The set's `icon_source_uri`, if any
 * @returns A 12-digit lowercase hex token, or `null` for an absent or blank address
 */
export function toSymbolVersion(iconSourceUri: string | null | undefined): string | null {
  if (iconSourceUri === null || iconSourceUri === undefined || iconSourceUri === '') return null;
  return createHash('sha256')
    .update(`${SYMBOL_DRAWING}:${iconSourceUri}`)
    .digest('hex')
    .slice(0, SYMBOL_VERSION_LENGTH);
}

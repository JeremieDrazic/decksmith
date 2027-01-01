import { prisma } from '@decksmith/db';
import { SetSymbolSchema, type SetSymbol } from '@decksmith/schema/card/sets';
import { SET_SYMBOL_NOT_FOUND } from '@decksmith/schema/errors/codes';

import { ServiceError } from '../../errors.js';

import { toSymbolVersion } from './to-symbol-version.js';

/** A set's symbol with its version — the value {@link getCardSetSymbol} returns. */
type CardSetSymbolRecord = SetSymbol & {
  /** The same token as the set's `symbolVersion` in the sets list. */
  version: string;
};

/**
 * Reads the symbol of one set from the `sets` table (ADR-0036), with its current version.
 *
 * `icon_paths` is JSONB written by the sets sync. It is validated here and not trusted: a set that
 * is unknown, has no symbol, or holds a malformed one all end as "no symbol", never as a broken
 * image.
 *
 * @param code - The set's lowercase code, e.g. "dsk"
 * @returns The symbol's viewBox and paths, and its version
 * @throws {ServiceError} SET_SYMBOL_NOT_FOUND if the set is unknown or has no usable symbol
 */
export async function getCardSetSymbol(code: string): Promise<CardSetSymbolRecord> {
  const set = await prisma.mtgSet.findUnique({
    where: { code },
    select: { iconViewBox: true, iconPaths: true, iconSourceUri: true },
  });
  const version = toSymbolVersion(set?.iconSourceUri);
  const symbol = SetSymbolSchema.safeParse({ viewBox: set?.iconViewBox, paths: set?.iconPaths });
  if (version === null || !symbol.success) {
    throw new ServiceError(SET_SYMBOL_NOT_FOUND, 'Set symbol not found');
  }
  return { ...symbol.data, version };
}

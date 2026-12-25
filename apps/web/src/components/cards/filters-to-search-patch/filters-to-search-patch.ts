import { KeywordsOpSchema, type KeywordsOp } from '@decksmith/schema/card/search';
import type { Color, Format, Rarity } from '@decksmith/schema/primitives/enums';

import type { CardFilters } from '../card-filters.types';

/**
 * The filter-dimension subset of the URL search params — everything a filter change (or a
 * reset, which maps an empty {@link CardFilters}) rewrites. Every field is listed, so a new
 * filter added to {@link filtersToSearchPatch} must appear here or the compiler complains.
 */
type FilterSearchPatch = {
  colors: Color[] | undefined;
  identity: Color[] | undefined;
  rarities: [Rarity] | undefined;
  cmcMin: number | undefined;
  cmcMax: number | undefined;
  format: Format | undefined;
  sets: string[] | undefined;
  finishes: [string] | undefined;
  cardType: string[] | undefined;
  oracle: string | undefined;
  keywords: string[] | undefined;
  keywordsOp: KeywordsOp | undefined;
};

/**
 * Maps the UI's complete filter state back onto the URL's filter params — the inverse of
 * building {@link CardFilters} from the route's `search`. It is the single place a filter
 * becomes URL state, so the URL stays canonical no matter how the UI got there:
 * - single-select dimensions (rarity, finish) become their one-element arrays, `undefined`
 *   when cleared;
 * - the always-present multi-selects drop to `undefined` when empty so they leave the URL;
 * - the keyword operator is written **only** as `and` and **only** with two or more keywords
 *   — `or` is the default (absent), and an operator is meaningless below two keywords. This
 *   is the one guard against a stale `keywordsOp` lingering in the URL (a chip removal or a
 *   hand-edited link), so neither the chips nor the picker need to repeat it.
 *
 * @param next - The UI's complete filter state.
 * @returns The filter params to spread into the route's search (page is set by the caller).
 */
export function filtersToSearchPatch(next: CardFilters): FilterSearchPatch {
  const keywords = next.keywords && next.keywords.length > 0 ? next.keywords : undefined;
  return {
    colors: next.colors.length > 0 ? next.colors : undefined,
    identity: next.identity.length > 0 ? next.identity : undefined,
    rarities: next.rarity === '' ? undefined : [next.rarity],
    cmcMin: next.cmcMin,
    cmcMax: next.cmcMax,
    format: next.format,
    sets: next.sets.length > 0 ? next.sets : undefined,
    finishes: next.finish === undefined ? undefined : [next.finish],
    cardType: next.cardType && next.cardType.length > 0 ? next.cardType : undefined,
    // Oracle is a single free-text string; CardOracleField commits undefined when cleared,
    // so it maps straight through (no empty string reaches the URL).
    oracle: next.oracle,
    keywords,
    keywordsOp:
      keywords && keywords.length >= 2 && next.keywordsOp === KeywordsOpSchema.enum.and
        ? KeywordsOpSchema.enum.and
        : undefined,
  };
}

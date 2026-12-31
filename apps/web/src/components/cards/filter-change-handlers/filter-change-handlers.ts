import type { MatchOp } from '@decksmith/schema/card/search';
import type { Color, Format, Rarity } from '@decksmith/schema/primitives/enums';

import type { CardFilters } from '../card-filters.types';

/**
 * One change handler per filter dimension, each sending only its own fields as a patch. Built once
 * per `onChange` (in a `useMemo`), the handlers keep their identity from one render to the next, so
 * a control whose value did not change can skip the render (coding-rules § Re-renders).
 *
 * The two free-form dimensions are normalised here, the one place a control's raw value becomes
 * filter state: an empty Oracle text and an empty keyword list both mean "no filter".
 *
 * @param onChange - Receives the patch to merge into the filter state.
 * @returns The handlers, keyed by what they change.
 */
export function filterChangeHandlers(onChange: (patch: Partial<CardFilters>) => void) {
  return {
    colors: (colors: Color[]) => onChange({ colors }),
    identity: (identity: Color[]) => onChange({ identity }),
    mana: (range: { cmcMin?: number; cmcMax?: number }) =>
      onChange({ cmcMin: range.cmcMin, cmcMax: range.cmcMax }),
    rarities: (rarities: Rarity[]) => onChange({ rarities }),
    formats: (formats: Format[]) => onChange({ formats }),
    sets: (sets: string[]) => onChange({ sets }),
    finishes: (finishes: string[]) => onChange({ finishes }),
    cardType: (cardType: string[]) => onChange({ cardType }),
    cardTypeOp: (cardTypeOp: MatchOp) => onChange({ cardTypeOp }),
    oracle: (oracle: string) => onChange({ oracle: oracle === '' ? undefined : oracle }),
    keywords: (keywords: string[]) =>
      onChange({ keywords: keywords.length > 0 ? keywords : undefined }),
    keywordsOp: (keywordsOp: MatchOp) => onChange({ keywordsOp }),
  };
}

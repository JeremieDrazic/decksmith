import type { MatchOp } from '@decksmith/schema/card/search';
import type { Color, Format, Rarity } from '@decksmith/schema/primitives/enums';

/**
 * The browse page's filter state as the UI holds it — a single value object threaded
 * through the filter composers ({@link CardSearchBar}, {@link CardFilterControls},
 * {@link CardFilterDrawer}, {@link ActiveFilterChips}) instead of one prop per dimension.
 * Adding a filter means a field here and a control that reads it, never a new prop on
 * every composer (see ADR-0018 § State Management, "prop drilling vs context").
 *
 * It is derived from the route's URL search params (the single source of truth) and the
 * route maps it back through `navigate`; it is never stored in a context or a client
 * store.
 *
 * It travels down whole and comes back up as a **patch**: a control calls `onFiltersChange` with
 * only the fields it changes (`{ sets: next }`), and the route merges that into the filters of the
 * previous URL (`applyFiltersPatch`). A control never rebuilds the whole state from the copy it
 * was given.
 *
 * Field convention: the always-rendered multi-selects (`colors`, `identity`, `rarities`, `sets`) are
 * required arrays with `[]` as their empty state; every other dimension is optional, where
 * absent/`undefined` means "no filter" (including the optional array `cardType`). So a
 * consumer of an optional array reads it as `filters.cardType ?? []`.
 */
export type CardFilters = {
  colors: Color[];
  /**
   * Colour identity (the Commander sense): keeps cards whose identity is a subset of
   * these colours; colourless cards fit any. Multi-select WUBRG, or `['C']` for
   * colourless-only (`C` is exclusive in the UI). Empty = no identity filter.
   */
  identity: Color[];
  /** Rarities, combined with OR (cards at any of them). Empty = every rarity. */
  rarities: Rarity[];
  /**
   * Card-type terms (AND, case-insensitive substring on the type line), e.g.
   * `['Legendary', 'Creature']`. Absent/empty = no type filter.
   */
  cardType?: string[];
  /**
   * Oracle-text query: a single case-insensitive substring the rules text must contain
   * (the whole phrase, not split into terms), e.g. `'draw a card'`. Absent/empty = no
   * oracle filter. Free text, English-only — structured abilities belong to a keyword
   * filter, not here.
   */
  oracle?: string;
  /**
   * Inclusive mana-value bounds, matching the API's `cmcMin`/`cmcMax`. The UI is an
   * operator + value (`= / ≥ / ≤`): an exact value is `cmcMin === cmcMax`, `≥` sets only
   * `cmcMin`, `≤` only `cmcMax`. Both `undefined` means no mana-value filter.
   */
  cmcMin?: number;
  cmcMax?: number;
  /** Format legality, combined with OR: cards legal in any of these. Absent or empty = any. */
  formats?: Format[];
  /**
   * Set/edition: keeps cards printed in any of these sets (by lowercase set code; the API
   * ORs them). Multi-select in the UI, so a required array with `[]` as its empty state,
   * like {@link CardFilters.colors}.
   */
  sets: string[];
  /**
   * Finishes (nonfoil / foil / etched), combined with OR: keeps cards available in any of them.
   * Absent or empty = every finish.
   */
  finishes?: string[];
  /**
   * Keyword abilities (Flying, Trample…) a card must carry. Multi-select; absent/empty =
   * no keyword filter. Values are the raw English Scryfall vocabulary (localised later).
   */
  keywords?: string[];
  /**
   * How the selected {@link CardFilters.keywords} combine: `and` (all) or otherwise `or`
   * (any). `undefined` reads as `or`; only meaningful with two or more keywords.
   */
  keywordsOp?: MatchOp;
  /**
   * How the card-type terms combine: `or` = a type line with any of them. Absent = all of them
   * (the default: a type line accumulates its terms). Kept with any number of terms, like
   * {@link CardFilters.keywordsOp}.
   */
  cardTypeOp?: MatchOp;
};

/**
 * One MTG set in our camelCase vocabulary — the output of {@link getSets}, the shape the worker
 * writes to the `sets` table (ADR-0036). The icon itself is fetched and parsed separately
 * ({@link fetchSetIcon}, then `parseSetIcon`), only when `iconSourceUri` changed.
 */
export type NormalizedSet = {
  /** Scryfall's set code, lowercase (e.g. `dsk`). */
  code: string;
  name: string;
  /** `expansion`, `commander`, `token`, `promo`… — open-ended. */
  setType: string;
  /** The main set of a satellite set (`dsc` → `dsk`), or `null` for a main set. */
  parentSetCode: string | null;
  releasedAt: Date | null;
  /** Scryfall's `icon_svg_uri`, cache-busting query included: it changes when the icon does. */
  iconSourceUri: string;
};

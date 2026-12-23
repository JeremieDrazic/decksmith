/**
 * Shared gallery-grid layout. The results grid and its loading skeleton apply the
 * exact same column/gap geometry, so the skeleton occupies the ready layout rather
 * than reflowing when data arrives. Used only in the wide (gallery) layout — the
 * mobile list is a separate shape — so no mobile column count is needed here.
 */
export const CARD_GRID_CLASS =
  'grid auto-rows-fr grid-cols-[repeat(auto-fill,minmax(12rem,1fr))] gap-x-8 gap-y-12 ' +
  'lg:gap-x-12 lg:gap-y-16';

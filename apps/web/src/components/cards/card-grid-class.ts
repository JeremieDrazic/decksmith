/**
 * Shared gallery-grid layout. The results grid and its loading skeleton apply the
 * exact same column/gap geometry, so the skeleton occupies the ready layout rather
 * than reflowing when data arrives (acceptance checklist: "share ready/skeleton
 * geometry"). Two columns at 320px, scaling up with the viewport.
 */
export const CARD_GRID_CLASS =
  'grid auto-rows-fr grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))] gap-x-4 gap-y-8 ' +
  'md:grid-cols-[repeat(auto-fill,minmax(12rem,1fr))] md:gap-x-8 md:gap-y-12 ' +
  'lg:gap-x-12 lg:gap-y-16';

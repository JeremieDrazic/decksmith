/**
 * Shared gallery-grid layout. The results grid and its loading skeleton apply the
 * exact same column/gap geometry, so the skeleton occupies the ready layout rather
 * than reflowing when data arrives (acceptance checklist: "share ready/skeleton
 * geometry"). Two columns at 320px, scaling up with the viewport.
 */
export const CARD_GRID_CLASS =
  'grid auto-rows-fr grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-x-4 gap-y-8 ' +
  'sm:grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] sm:gap-x-6 ' +
  'lg:grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] lg:gap-x-8 lg:gap-y-12';

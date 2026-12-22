import { Skeleton } from '@decksmith/web-ui';

import { CARD_GRID_CLASS } from './card-grid-class';

/** Default number of placeholder tiles — one page at the default page size. */
const DEFAULT_TILE_COUNT = 20;

/**
 * Loading projection for the results grid: placeholder tiles in the exact grid
 * geometry of {@link CardGrid}, so the ready layout does not reflow when data
 * arrives. Decorative and hidden from assistive technology — the caller owns the
 * `aria-busy`/live-region announcement.
 *
 * @param count - How many placeholder tiles to render (defaults to one page).
 */
export function CardGridSkeleton({ count = DEFAULT_TILE_COUNT }: { count?: number }) {
  return (
    <ul aria-hidden="true" className={CARD_GRID_CLASS}>
      {Array.from({ length: count }, (_, index) => (
        <li key={index} className="flex min-w-0 flex-col rounded-surface bg-surface px-4 pt-4 pb-3">
          <Skeleton className="aspect-[488/680] w-full rounded-surface" />
          <Skeleton shape="text" className="mt-4 h-4 w-3/4" />
          <div className="mt-2 flex items-center justify-between gap-2">
            <Skeleton shape="text" className="h-3 w-12" />
            <Skeleton shape="text" className="h-3 w-8" />
          </div>
        </li>
      ))}
    </ul>
  );
}

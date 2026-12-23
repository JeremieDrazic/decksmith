import { Skeleton } from '@decksmith/web-ui';

import { CARD_GRID_CLASS } from './card-grid-class';

/** Default number of placeholder results — one page at the default page size. */
const DEFAULT_COUNT = 20;

/**
 * Loading projection for {@link CardResults}: placeholder panels in the exact grid
 * (wide) or list (narrow) geometry of the ready results, so the layout does not
 * reflow when data arrives. The caller passes the same seeded `wide` as the ready
 * results, so a single shape is rendered (no first-paint flash). Decorative and hidden
 * from assistive technology — the caller owns the `aria-busy`/live-region announcement.
 *
 * @param count - How many placeholders to render (defaults to one page).
 * @param wide - Render the gallery-grid skeleton (true) or the list skeleton (false).
 */
export function CardResultsSkeleton({
  count = DEFAULT_COUNT,
  wide,
}: {
  count?: number;
  wide: boolean;
}) {
  const placeholders = Array.from({ length: count }, (_, index) => index);

  if (wide) {
    return (
      <ul aria-hidden="true" className={CARD_GRID_CLASS}>
        {placeholders.map((index) => (
          <li
            key={index}
            className="flex min-w-0 flex-col rounded-surface bg-surface px-4 pt-4 pb-3"
          >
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

  return (
    <ul aria-hidden="true" className="space-y-4">
      {placeholders.map((index) => (
        <li key={index} className="flex gap-3 rounded-surface bg-surface p-3">
          <Skeleton className="aspect-[488/680] w-24 shrink-0 rounded-surface" />
          <div className="flex-1 space-y-2 pt-1">
            <Skeleton shape="text" className="h-5 w-3/4" />
            <Skeleton shape="text" className="h-4 w-1/2" />
            <Skeleton shape="text" className="h-4 w-20" />
          </div>
        </li>
      ))}
    </ul>
  );
}

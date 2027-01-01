import { createContext, use, type ComponentProps, type ReactNode } from 'react';

import { useCardKeywords, useCardSearch, useCardSets } from '@decksmith/query';
import type { CardSet } from '@decksmith/schema/card/sets';

import type { CardsSearch } from '../cards-search.types';
import { CardFilterControls } from '../CardFilterControls';
import { CardFilterDrawer } from '../CardFilterDrawer';
import { CardFilterFooter } from '../CardFilterFooter';
import { CardFilterResultStatus } from '../CardFilterResultStatus';
import { CardFiltersTrigger } from '../CardFiltersTrigger';
import { countActiveFilters } from '../count-active-filters/count-active-filters';
import { searchToFilters } from '../search-to-filters/search-to-filters';
import { toSearchParams } from '../to-search-params/to-search-params';

import { cardsRoute } from './cards-route';
import { useCardFilterActions } from './use-card-filter-actions/use-card-filter-actions';

/** One empty list for the whole session: a `= []` default would be a new array on every render. */
const NO_SETS: CardSet[] = [];
const NO_KEYWORDS: string[] = [];

/** The number of active filters in the URL. A number, so it only changes when the count does. */
function selectActiveCount(search: CardsSearch): number {
  return countActiveFilters(searchToFilters(search));
}

/** The number of results for the URL, for the two parts of the drawer that show it. */
const ResultCount = createContext(0);

/**
 * Reads the result count once, above the drawer, and hands it to the parts that show it.
 *
 * It reads the same query as the page (same params, same cache entry), so it fetches nothing of
 * its own. It is a provider, and not a hook called by each part, because of when the parts exist:
 * the drawer's content is mounted only while it is open, and "keep the last result while the next
 * one loads" belongs to a mounted reader. A part that read the query itself would start from
 * nothing when the drawer opens during a load, and show "0 cards". This reader stays mounted.
 *
 * Only the parts that read the context render when the count changes: the drawer below is the
 * same element from one render to the next.
 */
function ResultCountProvider({ children }: { children: ReactNode }) {
  const params = cardsRoute.useSearch({ select: toSearchParams });
  const { data } = useCardSearch(params);
  return <ResultCount value={data?.total ?? 0}>{children}</ResultCount>;
}

/** The Filters button: renders for a change of the active count, and for nothing else. */
function Trigger({
  wide,
  ...triggerProps
}: { wide: boolean } & Omit<ComponentProps<typeof CardFiltersTrigger>, 'activeCount'>) {
  const activeCount = cardsRoute.useSearch({ select: selectActiveCount });
  return <CardFiltersTrigger {...triggerProps} activeCount={activeCount} wide={wide} />;
}

/** The live result count of the header. */
function Status() {
  return <CardFilterResultStatus resultCount={use(ResultCount)} />;
}

/**
 * The filter controls: the only part that renders for every filter change. The two reference
 * lists are the ones the active-filter chips read at page load, so they are in cache by the time
 * the drawer opens.
 */
function Controls({ wide }: { wide: boolean }) {
  const filters = cardsRoute.useSearch({ select: searchToFilters });
  const { setFilters } = useCardFilterActions();
  const { data: sets = NO_SETS } = useCardSets();
  const { data: keywords = NO_KEYWORDS } = useCardKeywords();
  return (
    <CardFilterControls
      filters={filters}
      onFiltersChange={setFilters}
      sets={sets}
      keywords={keywords}
      wide={wide}
    />
  );
}

/** The footer's actions: Reset while a filter is active, and "Show N cards". */
function Footer() {
  const activeCount = cardsRoute.useSearch({ select: selectActiveCount });
  const { resetFilters } = useCardFilterActions();
  return (
    <CardFilterFooter
      activeCount={activeCount}
      resultCount={use(ResultCount)}
      onReset={resetFilters}
    />
  );
}

/**
 * The filter drawer of `/cards`, connected: the {@link CardFilterDrawer} shell with each slot
 * filled by a part that reads its own source. The trigger reads the active count, the controls
 * read the filters, the status and the footer read the result count.
 *
 * Nothing is subscribed at this level, so a filter change renders the controls, and the count
 * where it is shown, but neither this component nor the drawer's shell (coding-rules.md §
 * Connected components). The parts are private to this file: each is a few lines of wiring
 * around a presentational component that has its own stories.
 *
 * @param wide - The seeded viewport shape, from the route.
 */
export function ConnectedCardFilterDrawer({ wide }: { wide: boolean }) {
  return (
    <ResultCountProvider>
      <CardFilterDrawer
        trigger={<Trigger wide={wide} />}
        status={<Status />}
        footer={<Footer />}
        wide={wide}
      >
        <Controls wide={wide} />
      </CardFilterDrawer>
    </ResultCountProvider>
  );
}

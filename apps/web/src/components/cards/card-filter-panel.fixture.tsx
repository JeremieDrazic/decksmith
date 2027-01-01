import type { CardFilters } from './card-filters.types';
import { CardFilterControls } from './CardFilterControls';
import { CardFilterDrawer } from './CardFilterDrawer';
import { CardFilterFooter } from './CardFilterFooter';
import { CardFilterResultStatus } from './CardFilterResultStatus';
import { CardFiltersTrigger } from './CardFiltersTrigger';
import { SAMPLE_CARD_SETS } from './card-sets.fixture';
import { countActiveFilters } from './count-active-filters/count-active-filters';

const SETS = SAMPLE_CARD_SETS.slice(0, 2);
const KEYWORDS = ['Flying', 'Trample', 'Haste'];
const RESULT_COUNT = 128;

/**
 * The filter drawer for stories that have no router: the shell with its slots filled by the
 * presentational parts, all fed from the filter state the story holds. The page fills the same
 * slots with connected parts (`ConnectedCardFilterDrawer`).
 */
export function StoryFilterPanel({
  filters,
  onFiltersChange,
  onReset,
  wide,
}: {
  filters: CardFilters;
  onFiltersChange: (patch: Partial<CardFilters>) => void;
  onReset: () => void;
  wide: boolean;
}) {
  const activeCount = countActiveFilters(filters);
  return (
    <CardFilterDrawer
      trigger={<CardFiltersTrigger activeCount={activeCount} wide={wide} />}
      status={<CardFilterResultStatus resultCount={RESULT_COUNT} />}
      footer={
        <CardFilterFooter activeCount={activeCount} resultCount={RESULT_COUNT} onReset={onReset} />
      }
      wide={wide}
    >
      <CardFilterControls
        filters={filters}
        onFiltersChange={onFiltersChange}
        sets={SETS}
        keywords={KEYWORDS}
        wide={wide}
      />
    </CardFilterDrawer>
  );
}

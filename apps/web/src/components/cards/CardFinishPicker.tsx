import { useTranslation } from 'react-i18next';

import { ToggleGroup, ToggleGroupItem } from '@decksmith/web-ui';

import { ALL_FILTER_VALUE } from './all-filter-value';
import { filterControlSize } from './filter-control-size';

/**
 * The finishes a card can be printed in. A local constant, not a schema enum: the
 * `Card.finishes` column is an open-ended `String[]` (Scryfall may add finish kinds),
 * so these are the values the UI offers, not a validated domain type.
 */
const FINISH_OPTIONS = ['nonfoil', 'foil', 'etched'] as const;

/**
 * Single-select finish filter: a toggle group with an explicit "all" option, matching
 * the reviewed reference. Only four short options, so a toggle group reads well at every
 * width (unlike the many-option format/edition pickers). The group names itself "Finish"
 * and conveys the value through the pressed option; the caller renders the visible
 * heading beside it.
 *
 * Purely presentational; the caller owns the URL and resets page to 1 on change.
 *
 * @param finish - Selected finish, or undefined for all finishes.
 * @param onFinishChange - Called with the next finish (undefined clears it).
 * @param wide - The seeded viewport shape (from the route), not a local media query, so
 *   the control never flashes the mobile shape on a desktop reload.
 */
export function CardFinishPicker({
  finish,
  onFinishChange,
  wide,
}: {
  finish: string | undefined;
  onFinishChange: (finish: string | undefined) => void;
  wide: boolean;
}) {
  const { t } = useTranslation('common');

  return (
    <ToggleGroup
      value={[finish ?? ALL_FILTER_VALUE]}
      onValueChange={(values) => {
        const value = values.at(0);
        onFinishChange(value === ALL_FILTER_VALUE || value === undefined ? undefined : value);
      }}
      aria-label={t('cardBrowser.criteria.finish')}
      variant="secondary"
      size={filterControlSize(wide)}
      spacing={2}
      className="flex-wrap"
    >
      <ToggleGroupItem value={ALL_FILTER_VALUE}>{t('cardBrowser.finishes.all')}</ToggleGroupItem>
      {FINISH_OPTIONS.map((option) => (
        <ToggleGroupItem key={option} value={option}>
          {t(`cardBrowser.finishes.${option}`)}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

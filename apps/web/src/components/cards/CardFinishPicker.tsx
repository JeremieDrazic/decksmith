import { memo } from 'react';
import { useTranslation } from 'react-i18next';

import { ToggleGroup, ToggleGroupItem } from '@decksmith/web-ui';

import { filterControlSize } from './filter-control-size';

/**
 * The finishes a card can be printed in. A local constant, not a schema enum: the
 * `Card.finishes` column is an open-ended `String[]` (Scryfall may add finish kinds),
 * so these are the values the UI offers, not a validated domain type.
 */
const FINISH_OPTIONS = ['nonfoil', 'foil', 'etched'] as const;

/**
 * Multiple-choice finish filter: cards available in any of the chosen finishes (OR; nothing
 * pressed = every finish, so there is no "All" item). Only three short options, so a toggle
 * group reads well at every width (unlike the many-option format/edition pickers). The group is
 * named by the caller's visible heading (`labelId`), or names itself "Finish" without one, and
 * conveys the value through its pressed items.
 *
 * Purely presentational; the caller owns the URL and resets page to 1 on change.
 *
 * @param finishes - Selected finishes; empty for every finish.
 * @param onFinishesChange - Called with the next finishes, in the options' order.
 * @param wide - The seeded viewport shape (from the route), not a local media query, so
 *   the control never flashes the mobile shape on a desktop reload.
 * @param labelId - Id of the visible heading naming the group (`aria-labelledby`); without one the
 *   group names itself.
 */
export const CardFinishPicker = memo(function CardFinishPicker({
  finishes,
  onFinishesChange,
  wide,
  labelId,
}: {
  finishes: string[];
  onFinishesChange: (finishes: string[]) => void;
  wide: boolean;
  labelId?: string;
}) {
  const { t } = useTranslation('common');

  return (
    <ToggleGroup
      multiple
      value={finishes}
      // Keep the options' order whatever the picking order, so a choice has one URL.
      onValueChange={(values) =>
        onFinishesChange(FINISH_OPTIONS.filter((option) => values.includes(option)))
      }
      aria-labelledby={labelId}
      aria-label={labelId ? undefined : t('cardBrowser.criteria.finish')}
      variant="secondary"
      size={filterControlSize(wide)}
      spacing={2}
      className="flex-wrap"
    >
      {FINISH_OPTIONS.map((option) => (
        <ToggleGroupItem key={option} value={option}>
          {t(`cardBrowser.finishes.${option}`)}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
});

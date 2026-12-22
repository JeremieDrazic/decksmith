import { useTranslation } from 'react-i18next';

import { Button, Tag } from '@decksmith/web-ui';

/**
 * The active search/filter criteria as removable chips, so the current query is
 * visible and each constraint can be dropped individually. Long labels truncate
 * while the dismiss control stays reachable. A "clear all" appears once more than
 * one chip is active. Hidden when nothing is active.
 *
 * @param chips - One entry per active criterion: a stable `key` and a display `label`.
 * @param onRemove - Drops a single criterion by its key.
 * @param onClearAll - Drops every criterion at once.
 */
export function ActiveFilterChips({
  chips,
  onRemove,
  onClearAll,
}: {
  chips: { key: string; label: string }[];
  onRemove: (key: string) => void;
  onClearAll: () => void;
}) {
  const { t } = useTranslation('common');

  if (chips.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <Tag
          key={chip.key}
          tone="accent"
          onDismiss={() => onRemove(chip.key)}
          dismissLabel={t('cardBrowser.removeFilter', { filter: chip.label })}
        >
          <span className="max-w-40 truncate">{chip.label}</span>
        </Tag>
      ))}
      {chips.length > 1 ? (
        <Button variant="ghost" size="sm" onClick={onClearAll}>
          {t('cardBrowser.removeFilters')}
        </Button>
      ) : null}
    </div>
  );
}

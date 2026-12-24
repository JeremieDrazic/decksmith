import { useTranslation } from 'react-i18next';

import type { CardSet } from '@decksmith/schema/card/sets';
import { SearchableSelect } from '@decksmith/web-ui';

/**
 * Single-select set/edition filter: a searchable combobox over the full set list
 * (hundreds of entries, so a plain dropdown would not do), with an explicit "All
 * editions" option that clears it. Sets are filtered client-side by name and code.
 *
 * Presentational: the set list (server data) is fetched once by the route via
 * `useCardSets` and passed in, rather than fetched here — so this control and the
 * composers that render it stay provider-free and Storybook-testable. A set may be
 * selected (from the URL) before the list has loaded, or name an unknown code; so when
 * the selected code is not in the list, the control falls back to a synthetic option
 * showing the code, keeping the control's value in step with the active filter rather
 * than silently reading as "All editions". The caller owns the URL and resets page to 1
 * on change. The set-symbol icon the design shows is deferred — it needs a production
 * source for per-set symbols, which the sync does not yet store.
 *
 * @param set - Selected set code, or undefined for all editions.
 * @param onSetChange - Called with the next set code (undefined clears it).
 * @param sets - The available sets ({ code, name }); empty while the list loads.
 * @param wide - The seeded viewport shape (sizes the control; no media query).
 * @param id - Input id, paired with the caller's visible "Edition" label.
 */
export function CardSetPicker({
  set,
  onSetChange,
  sets,
  wide,
  id,
}: {
  set: string | undefined;
  onSetChange: (set: string | undefined) => void;
  sets: CardSet[];
  wide: boolean;
  id: string;
}) {
  const { t } = useTranslation('common');

  const options = [
    { value: '', label: t('cardBrowser.anyEdition') },
    ...sets.map((cardSet) => ({ value: cardSet.code, label: cardSet.name })),
  ];
  // Keep the control's value in step with the filter when a set is selected (e.g. from
  // the URL) before the list has loaded, or names a code the list does not contain.
  if (set !== undefined && !sets.some((cardSet) => cardSet.code === set)) {
    options.push({ value: set, label: set.toUpperCase() });
  }

  return (
    <SearchableSelect
      id={id}
      label={t('cardBrowser.criteria.edition')}
      controlSize={wide ? 'sm' : 'lg'}
      emptyMessage={t('cardBrowser.noMatchingOption')}
      value={set ?? ''}
      options={options}
      onChange={(value) => onSetChange(value || undefined)}
    />
  );
}

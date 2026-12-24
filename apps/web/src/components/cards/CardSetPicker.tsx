import { useTranslation } from 'react-i18next';

import type { CardSet } from '@decksmith/schema/card/sets';
import { SearchableMultiSelect, type SearchOption } from '@decksmith/web-ui';

import { filterControlSize } from './filter-control-size';

/**
 * Multi-select set/edition filter: a searchable combobox over the full set list
 * (hundreds of entries, so a plain dropdown would not do), each chosen edition kept as a
 * removable chip. Sets are filtered client-side by name and code; a card matches when it
 * was printed in any of the chosen editions (the API ORs them).
 *
 * Presentational: the set list (server data) is fetched once by the route via
 * `useCardSets` and passed in, rather than fetched here — so this control and the
 * composers that render it stay provider-free and Storybook-testable. A set may be
 * selected (from the URL) before the list has loaded, or name an unknown code; so a
 * selected code that is not in the list gets a synthetic option showing the code,
 * keeping the chip labelled rather than dropping it. The caller owns the URL and resets
 * page to 1 on change. The set-symbol icon the design shows is deferred — it needs a
 * production source for per-set symbols, which the sync does not yet store.
 *
 * @param value - Selected set codes (empty for all editions).
 * @param onChange - Called with the next list of set codes.
 * @param sets - The available sets ({ code, name }); empty while the list loads.
 * @param wide - The seeded viewport shape (sizes the control; no media query).
 * @param id - Input id, paired with the caller's visible "Edition" label.
 */
export function CardSetPicker({
  value,
  onChange,
  sets,
  wide,
  id,
}: {
  value: string[];
  onChange: (value: string[]) => void;
  sets: CardSet[];
  wide: boolean;
  id: string;
}) {
  const { t } = useTranslation('common');

  const options: SearchOption[] = sets.map((cardSet) => ({
    value: cardSet.code,
    label: cardSet.name,
  }));
  // Keep a selected code visible as a labelled chip when it is not in the list yet (e.g.
  // read from the URL before the list has loaded) or names a code the list lacks.
  for (const code of value) {
    if (!sets.some((cardSet) => cardSet.code === code)) {
      options.push({ value: code, label: code.toUpperCase() });
    }
  }

  return (
    <SearchableMultiSelect
      id={id}
      label={t('cardBrowser.criteria.edition')}
      controlSize={filterControlSize(wide)}
      emptyMessage={t('cardBrowser.noMatchingOption')}
      placeholder={t('cardBrowser.anyEdition')}
      values={value}
      options={options}
      removeLabel={(edition) => t('cardBrowser.removeEdition', { edition })}
      onChange={onChange}
    />
  );
}

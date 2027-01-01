import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import type { CardSet } from '@decksmith/schema/card/sets';
import {
  SearchableMultiSelect,
  type SearchOption,
  SheetStackPage,
  SheetStackRow,
} from '@decksmith/web-ui';

import { ConnectedSetSymbol } from './connected/ConnectedSetSymbol';
import { filterControlSize } from './filter-control-size';
import { groupEditions } from './group-editions';
import { withSelectedOptions } from './with-selected-options/with-selected-options';

const EDITION_PAGE_ID = 'edition';

/**
 * Multi-select set/edition filter. On wide viewports it is a searchable combobox over the full set
 * list (hundreds of entries, so a plain dropdown would not do): the trigger summarises the
 * selection, and each chosen edition is a removable chip in the active-filters area. On a narrow
 * viewport a popup must not stack over the filter sheet (#208), so it is a {@link SheetStackRow}
 * opening a sub-page that renders the same control `inline` (the search on top, the list below,
 * no floating popup) — the user ticks several editions and taps Back.
 *
 * Every main edition heads a group, named with its year, listing its sub-editions under it (a
 * group of one when it has none; ADR-0036 §5). Sets are filtered client-side by name and code; a
 * card matches when it was printed in any of the chosen editions (the API ORs them). The set list
 * (server data) is fetched once by the route and passed in. Each edition shown draws its symbol,
 * which fetches its own drawing ({@link ConnectedSetSymbol}): a story of this control needs the
 * `withCardsApi` decorator. A selected code absent from the list (read from the URL before it
 * loads, or unknown) gets a synthetic option so the chip/row stays labelled. The caller owns the
 * URL and resets page to 1 on change.
 *
 * @param value - Selected set codes (empty for all editions).
 * @param onChange - Called with the next list of set codes.
 * @param sets - The available sets, newest first; empty while the list loads.
 * @param wide - The seeded viewport shape (sizes the control; no media query).
 * @param id - Control id: the trigger, paired with the caller's visible "Edition" label (wide), or
 *   the sub-page's search field (narrow).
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

  // Built once per list, never per render: a new array on each render made the picker re-process
  // its ~1,000 options on every pick. Kept by hand: the compiler caches a value together with the
  // call it is handed to, so without this `useMemo` it rebuilds the list on every pick
  // (coding-rules.md § Re-renders, rule 2).
  const listed = useMemo(
    () =>
      // Sub-editions under their main edition, each with its symbol (ADR-0036 §5).
      groupEditions(sets).map(({ set, group }): SearchOption => ({
        value: set.code,
        label: set.name,
        icon: <ConnectedSetSymbol code={set.code} version={set.symbolVersion} />,
        group,
      })),
    [sets]
  );
  // Keep a selected code visible as a labelled option when it is not in the list yet (e.g. read from
  // the URL before the list has loaded) or names a code the list lacks.
  const options = useMemo(
    () =>
      // Its own group, like every edition: without one it would sit under the last heading.
      withSelectedOptions(listed, value, (code) => ({
        value: code,
        label: code.toUpperCase(),
        group: { key: code, label: code.toUpperCase() },
      })),
    [listed, value]
  );

  if (!wide) {
    return (
      <>
        <SheetStackRow
          label={t('cardBrowser.criteria.edition')}
          placeholder={t('cardBrowser.anyEdition')}
          chips={value.map(
            (code) =>
              options.find((option) => option.value === code) ?? { value: code, label: code }
          )}
          onRemove={(code) => onChange(value.filter((item) => item !== code))}
          removeLabel={(label) => t('cardBrowser.removeEdition', { edition: label })}
          pageId={EDITION_PAGE_ID}
        />
        <SheetStackPage
          id={EDITION_PAGE_ID}
          title={t('cardBrowser.criteria.edition')}
          backLabel={t('cardBrowser.backToFilters')}
        >
          <SearchableMultiSelect
            id={id}
            inline
            label={t('cardBrowser.criteria.edition')}
            controlSize={filterControlSize(wide)}
            emptyMessage={t('cardBrowser.noMatchingOption')}
            placeholder={t('cardBrowser.anyEdition')}
            values={value}
            options={options}
            searchLabel={t('cardBrowser.searchEditions')}
            searchPlaceholder={t('cardBrowser.searchEditions')}
            removeLabel={(label) => t('cardBrowser.removeEdition', { edition: label })}
            onChange={onChange}
          />
        </SheetStackPage>
      </>
    );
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
      searchLabel={t('cardBrowser.searchEditions')}
      removeLabel={(label) => t('cardBrowser.removeEdition', { edition: label })}
      onChange={onChange}
    />
  );
}

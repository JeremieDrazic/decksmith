import { useTranslation } from 'react-i18next';

import { KeywordsOpSchema, type KeywordsOp } from '@decksmith/schema/card/search';
import {
  SearchableMultiSelect,
  type SearchOption,
  SheetStackPage,
  SheetStackRow,
  ToggleGroup,
  ToggleGroupItem,
} from '@decksmith/web-ui';

import { filterControlSize } from './filter-control-size';

const KEYWORD_PAGE_ID = 'keyword';

/** The any/all operator, shared by the wide combobox and the mobile sub-page (shown once two or
 *  more keywords are selected). */
function KeywordOpToggle({
  op,
  onOpChange,
  wide,
}: {
  op: KeywordsOp | undefined;
  onOpChange: (op: KeywordsOp) => void;
  wide: boolean;
}) {
  const { t } = useTranslation('common');
  const resolvedOp = op ?? KeywordsOpSchema.enum.or;
  return (
    <ToggleGroup
      value={[resolvedOp]}
      onValueChange={(values) => {
        // Single-select, but Base UI lets the pressed item un-press (values → []). Treat it like a
        // radio: ignore the empty case so a choice is always kept (and pressing the pressed button is
        // a no-op, not a silent flip to the other operator).
        const next = values.at(0);
        if (next === undefined) {
          return;
        }
        onOpChange(next === KeywordsOpSchema.enum.and ? next : KeywordsOpSchema.enum.or);
      }}
      aria-label={t('cardBrowser.keywordMatch')}
      variant="secondary"
      spacing={2}
      size={filterControlSize(wide)}
      touch
    >
      <ToggleGroupItem value={KeywordsOpSchema.enum.or}>
        {t('cardBrowser.keywordMatchAny')}
      </ToggleGroupItem>
      <ToggleGroupItem value={KeywordsOpSchema.enum.and}>
        {t('cardBrowser.keywordMatchAll')}
      </ToggleGroupItem>
    </ToggleGroup>
  );
}

/**
 * Multi-select keyword-ability filter, plus an any/all operator once two or more are selected (a card
 * matches when it carries any (OR) or all (AND) of them). On wide viewports it is a searchable
 * combobox whose trigger summarises the selection (each keyword's chip lives in the active-filters
 * area); on a narrow viewport a popup must not stack over the filter sheet (#208), so it is a
 * {@link SheetStackRow} opening a sub-page that renders the same control `inline` (search on top,
 * list below) with the same operator toggle.
 *
 * Presentational: the keyword list (server data) is fetched once by the route and passed in, so this
 * control stays provider-free and Storybook-testable. A selected value absent from the list (read
 * from the URL before it loads, or unknown) gets a synthetic option so the chip/row stays labelled.
 * The values are the raw English Scryfall keywords (localisation is the separate epic); the operator
 * labels are translated. The caller owns the URL and resets page to 1 on change.
 *
 * @param value - Selected keywords (empty for no keyword filter).
 * @param op - How the keywords combine (`and` = all); `undefined` reads as `or` (any).
 * @param keywords - The available keyword vocabulary; empty while the list loads.
 * @param onChange - Called with the next list of keywords.
 * @param onOpChange - Called with the next operator.
 * @param wide - The seeded viewport shape (sizes the control; no media query).
 * @param id - Control id: the trigger, paired with the caller's visible "Keyword" label (wide), or
 *   the sub-page's search field (narrow).
 */
export function CardKeywordPicker({
  value,
  op,
  keywords,
  onChange,
  onOpChange,
  wide,
  id,
}: {
  value: string[];
  op: KeywordsOp | undefined;
  keywords: string[];
  onChange: (value: string[]) => void;
  onOpChange: (op: KeywordsOp) => void;
  wide: boolean;
  id: string;
}) {
  const { t } = useTranslation('common');

  const options: SearchOption[] = keywords.map((keyword) => ({ value: keyword, label: keyword }));
  // Keep a selected keyword visible as a labelled option when it is not in the list yet (e.g. read
  // from the URL before the list has loaded) or names a value the list lacks.
  for (const keyword of value) {
    if (!keywords.includes(keyword)) {
      options.push({ value: keyword, label: keyword });
    }
  }

  const opToggle =
    value.length >= 2 ? <KeywordOpToggle op={op} onOpChange={onOpChange} wide={wide} /> : null;

  if (!wide) {
    return (
      <>
        <SheetStackRow
          label={t('cardBrowser.criteria.keyword')}
          value={
            value.length > 0
              ? t('cardBrowser.selectedCount', { count: value.length })
              : t('cardBrowser.anyKeyword')
          }
          pageId={KEYWORD_PAGE_ID}
        />
        <SheetStackPage
          id={KEYWORD_PAGE_ID}
          title={t('cardBrowser.criteria.keyword')}
          backLabel={t('cardBrowser.backToFilters')}
        >
          {/* The operator sits above the search: below a long list it would be scrolled out of reach. */}
          <div className="grid gap-2">
            {opToggle}
            <SearchableMultiSelect
              id={id}
              inline
              label={t('cardBrowser.criteria.keyword')}
              controlSize={filterControlSize(wide)}
              emptyMessage={t('cardBrowser.noMatchingOption')}
              placeholder={t('cardBrowser.anyKeyword')}
              values={value}
              options={options}
              searchLabel={t('cardBrowser.searchKeywords')}
              searchPlaceholder={t('cardBrowser.searchKeywords')}
              removeLabel={(label) => t('cardBrowser.removeKeyword', { keyword: label })}
              onChange={onChange}
            />
          </div>
        </SheetStackPage>
      </>
    );
  }

  return (
    <div className="grid gap-2">
      <SearchableMultiSelect
        id={id}
        label={t('cardBrowser.criteria.keyword')}
        controlSize={filterControlSize(wide)}
        emptyMessage={t('cardBrowser.noMatchingOption')}
        placeholder={t('cardBrowser.anyKeyword')}
        values={value}
        options={options}
        searchLabel={t('cardBrowser.searchKeywords')}
        removeLabel={(label) => t('cardBrowser.removeKeyword', { keyword: label })}
        onChange={onChange}
      />
      {opToggle}
    </div>
  );
}

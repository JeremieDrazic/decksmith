import { useId } from 'react';
import { useTranslation } from 'react-i18next';

import { KeywordsOpSchema, type KeywordsOp } from '@decksmith/schema/card/search';
import {
  SearchableMultiSelect,
  SegmentedControl,
  type SearchOption,
  SheetStackPage,
  SheetStackRow,
  Text,
} from '@decksmith/web-ui';

import { filterControlSize } from './filter-control-size';

const KEYWORD_PAGE_ID = 'keyword';

/**
 * The evergreen keywords: the abilities printed in nearly every set, so the ones players know best.
 * A curated list, not the most frequent in the data: frequency surfaces noise, not what people look
 * for (decided 2026-12-24). Values match Scryfall's English keyword names.
 */
const EVERGREEN_KEYWORDS = [
  'Flying',
  'Trample',
  'Deathtouch',
  'Lifelink',
  'Vigilance',
  'Haste',
  'Menace',
  'First strike',
];

/** Combining needs two keywords: below that the operator is disabled, and says why. */
const MIN_KEYWORDS_TO_COMBINE = 2;

/**
 * The any/all operator, in the picker's popup header (wide) or at the top of the sub-page
 * (narrow). Always shown, so nothing moves when the second keyword is picked; disabled below two,
 * with a hint that names the reason.
 */
function KeywordOpControl({
  op,
  count,
  onOpChange,
  wide,
}: {
  op: KeywordsOp | undefined;
  count: number;
  onOpChange: (op: KeywordsOp) => void;
  wide: boolean;
}) {
  const { t } = useTranslation('common');
  const hintId = useId();
  const disabled = count < MIN_KEYWORDS_TO_COMBINE;
  return (
    <div className="grid gap-1">
      <SegmentedControl
        aria-label={t('cardBrowser.keywordMatch')}
        aria-describedby={disabled ? hintId : undefined}
        size={filterControlSize(wide)}
        value={op ?? KeywordsOpSchema.enum.or}
        options={[
          { value: KeywordsOpSchema.enum.or, label: t('cardBrowser.keywordMatchAny') },
          { value: KeywordsOpSchema.enum.and, label: t('cardBrowser.keywordMatchAll') },
        ]}
        onValueChange={onOpChange}
        disabled={disabled}
      />
      {disabled ? (
        <Text id={hintId} size="xs" tone="muted">
          {t('cardBrowser.keywordMatchHint')}
        </Text>
      ) : null}
    </div>
  );
}

/**
 * Multi-select keyword-ability filter. A card matches when it carries any (OR) or all (AND) of the
 * selected keywords. The any/all operator lives in the picker's header, above the search, and the
 * evergreen keywords lead the list. On wide viewports it is a searchable combobox whose trigger
 * shows the keywords as chips (each one is also in the active-filters area). On a narrow viewport a
 * popup must not stack over the filter sheet (#208), so it is a {@link SheetStackRow} opening a
 * sub-page that renders the same control `inline`, with the same header and suggestions.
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

  // One picker for both shapes: the narrow sub-page renders it inline, the wide trigger opens it.
  const picker = (
    <SearchableMultiSelect
      id={id}
      inline={!wide}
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
      header={<KeywordOpControl op={op} count={value.length} onOpChange={onOpChange} wide={wide} />}
      suggested={{
        label: t('cardBrowser.keywordsEvergreen'),
        values: EVERGREEN_KEYWORDS,
        restLabel: t('cardBrowser.keywordsAll'),
      }}
    />
  );

  if (wide) {
    return picker;
  }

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
        {picker}
      </SheetStackPage>
    </>
  );
}

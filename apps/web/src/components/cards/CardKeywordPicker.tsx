import { useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { KeywordsOpSchema, type KeywordsOp } from '@decksmith/schema/card/search';
import {
  Field,
  FieldLabel,
  SearchableMultiSelect,
  type SearchOption,
  SheetStackPage,
  SheetStackRow,
  SuggestionChips,
  Text,
  ToggleGroup,
  ToggleGroupItem,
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

/** Combining needs two keywords: below that the operator is kept, but has nothing to act on yet. */
const MIN_KEYWORDS_TO_COMBINE = 2;

/**
 * The any/all operator, labelled like every field, full width at the top of the picker: in the popup
 * header (wide) or at the top of the sub-page (narrow). It can be set at any time, even before a
 * keyword is picked; it acts from the second keyword on, which a hint says while fewer are selected.
 * A one-of choice on `ToggleGroup`, as the reference's view switch: pressing the chosen item again
 * keeps it, and the pressed state slides between the two (`fill`).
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
  const labelId = useId();
  const hintId = useId();
  const groupRef = useRef<HTMLDivElement>(null);
  const pending = count < MIN_KEYWORDS_TO_COMBINE;
  return (
    <Field className="gap-1.5">
      <FieldLabel
        variant="body"
        id={labelId}
        // A toolbar is not a labelable element: clicking the label moves focus to the chosen item.
        onClick={() =>
          groupRef.current?.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus()
        }
      >
        {t('cardBrowser.keywordMatch')}
      </FieldLabel>
      <ToggleGroup
        ref={groupRef}
        fill
        variant="secondary"
        spacing={0}
        size={filterControlSize(wide)}
        touch={!wide}
        aria-labelledby={labelId}
        aria-describedby={pending ? hintId : undefined}
        value={[op ?? KeywordsOpSchema.enum.or]}
        onValueChange={(values) => {
          const next = KeywordsOpSchema.safeParse(values.at(0));
          if (next.success) {
            onOpChange(next.data);
          }
        }}
      >
        <ToggleGroupItem value={KeywordsOpSchema.enum.or}>
          {t('cardBrowser.keywordMatchAny')}
        </ToggleGroupItem>
        <ToggleGroupItem value={KeywordsOpSchema.enum.and}>
          {t('cardBrowser.keywordMatchAll')}
        </ToggleGroupItem>
      </ToggleGroup>
      {pending ? (
        <Text as="p" id={hintId} size="xs" tone="muted">
          {t('cardBrowser.keywordMatchHint')}
        </Text>
      ) : null}
    </Field>
  );
}

/**
 * Multi-select keyword-ability filter. A card matches when it carries any (OR) or all (AND) of the
 * selected keywords. The any/all operator lives in the picker's header, above the search, and the
 * evergreen keywords are one-click chips under the field. On wide viewports it is a searchable combobox whose trigger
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
  const fieldRef = useRef<HTMLDivElement>(null);
  const [announcement, setAnnouncement] = useState('');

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
    />
  );

  // The evergreen keywords as one-click chips under the field, as the card-type suggestions; a
  // picked one leaves the row (focus moves to its neighbour) and the pick is announced.
  const suggestions = (
    <>
      <SuggestionChips
        label={t('cardBrowser.keywordSuggestions', { field: t('cardBrowser.criteria.keyword') })}
        options={EVERGREEN_KEYWORDS.filter((keyword) => !value.includes(keyword)).map(
          (keyword) => ({ value: keyword, label: keyword })
        )}
        onPick={(keyword) => {
          onChange([...value, keyword]);
          setAnnouncement(t('cardBrowser.termAdded', { term: keyword }));
        }}
        // Last chip picked: back to the field — the trigger (wide) or the sheet row (narrow).
        onEmptied={() =>
          (
            fieldRef.current?.querySelector<HTMLElement>('[role="combobox"]') ??
            fieldRef.current?.querySelector<HTMLElement>('button')
          )?.focus()
        }
      />
      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </>
  );

  if (wide) {
    return (
      <div ref={fieldRef} className="grid gap-1.5">
        {picker}
        {suggestions}
      </div>
    );
  }

  return (
    <>
      <div ref={fieldRef} className="grid gap-1.5">
        <SheetStackRow
          label={t('cardBrowser.criteria.keyword')}
          placeholder={t('cardBrowser.anyKeyword')}
          chips={value.map((keyword) => ({ value: keyword, label: keyword }))}
          onRemove={(keyword) => {
            onChange(value.filter((item) => item !== keyword));
            setAnnouncement(t('cardBrowser.termRemoved', { term: keyword }));
          }}
          removeLabel={(label) => t('cardBrowser.removeKeyword', { keyword: label })}
          pageId={KEYWORD_PAGE_ID}
        />
        {suggestions}
      </div>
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

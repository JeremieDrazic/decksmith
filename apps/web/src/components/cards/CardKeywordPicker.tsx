import { useTranslation } from 'react-i18next';

import { KeywordsOpSchema, type KeywordsOp } from '@decksmith/schema/card/search';
import {
  SearchableMultiSelect,
  ToggleGroup,
  ToggleGroupItem,
  type SearchOption,
} from '@decksmith/web-ui';

import { filterControlSize } from './filter-control-size';

/**
 * Multi-select keyword-ability filter: a searchable combobox over the keyword vocabulary
 * (Flying, Trample…, hundreds of entries, so a plain dropdown would not do), each chosen
 * keyword kept as a removable chip, plus an any/all operator shown once two or more are
 * selected. A card matches when it carries any (OR) or all (AND) of the chosen keywords.
 *
 * Presentational: the keyword list (server data) is fetched once by the route via
 * `useCardKeywords` and passed in, rather than fetched here — so this control and the
 * composers that render it stay provider-free and Storybook-testable. A keyword may be
 * selected (from the URL) before the list has loaded, or name an unknown value; so a
 * selected value not in the list gets a synthetic option, keeping the chip labelled rather
 * than dropping it. The values are the raw English Scryfall keywords (localisation is the
 * separate epic); the operator labels are translated. The caller owns the URL and resets
 * page to 1 on change.
 *
 * @param value - Selected keywords (empty for no keyword filter).
 * @param op - How the keywords combine (`and` = all); `undefined` reads as `or` (any).
 * @param keywords - The available keyword vocabulary; empty while the list loads.
 * @param onChange - Called with the next list of keywords.
 * @param onOpChange - Called with the next operator.
 * @param wide - The seeded viewport shape (sizes the control; no media query).
 * @param id - Input id, paired with the caller's visible "Keyword" label.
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
  // Keep a selected keyword visible as a labelled chip when it is not in the list yet (e.g.
  // read from the URL before the list has loaded) or names a value the list lacks.
  for (const keyword of value) {
    if (!keywords.includes(keyword)) {
      options.push({ value: keyword, label: keyword });
    }
  }

  const resolvedOp = op ?? KeywordsOpSchema.enum.or;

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
        removeLabel={(keyword) => t('cardBrowser.removeKeyword', { keyword })}
        onChange={onChange}
      />
      {value.length >= 2 ? (
        <ToggleGroup
          value={[resolvedOp]}
          onValueChange={(values) => {
            // Single-select, but Base UI lets the pressed item un-press (values → []). Treat
            // it like a radio: ignore the empty case so a choice is always kept (and pressing
            // the pressed button is a no-op, not a silent flip to the other operator).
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
      ) : null}
    </div>
  );
}

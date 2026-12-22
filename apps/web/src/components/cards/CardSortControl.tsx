import { ArrowDownUp } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { CardSortSchema, type CardSort } from '@decksmith/schema/card/search';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@decksmith/web-ui';

/**
 * Sort picker for the browse page. Offers the four contract-supported criteria
 * (relevance, name, mana value, release date), all ascending — directional sort is
 * a later slice. `relevance` ranks against the query text, so it is offered only
 * when a query is present; with no explicit sort the service defaults to relevance
 * (with a query) or newest-first, and this control shows that effective default.
 *
 * @param value - The sort in the URL, or undefined (service default).
 * @param hasQuery - Whether a text query is active (gates `relevance`).
 * @param onChange - Commits a new sort criterion.
 */
export function CardSortControl({
  value,
  hasQuery,
  onChange,
}: {
  value: CardSort | undefined;
  hasQuery: boolean;
  onChange: (sort: CardSort) => void;
}) {
  const { t } = useTranslation('common');

  const options = CardSortSchema.options.filter(
    (option) => option !== CardSortSchema.enum.relevance || hasQuery
  );
  const effective =
    value !== undefined && options.includes(value)
      ? value
      : hasQuery
        ? CardSortSchema.enum.relevance
        : CardSortSchema.enum.released;

  return (
    <Select
      value={effective}
      onValueChange={(next) => {
        if (next !== null) {
          onChange(next);
        }
      }}
    >
      <SelectTrigger aria-label={t('cardBrowser.sortBy')} controlSize="sm" className="w-44">
        <SelectValue>
          <span className="inline-flex items-center gap-1.5">
            <ArrowDownUp aria-hidden="true" className="size-3.5 text-text-muted" />
            {t(`cardBrowser.sorts.${effective}`)}
          </span>
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option} value={option}>
            {t(`cardBrowser.sorts.${option}`)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

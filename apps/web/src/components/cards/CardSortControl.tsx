import { ArrowUpDown, CalendarDays, CaseSensitive, Check, Gem, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { CardSortSchema, type CardSort } from '@decksmith/schema/card/search';
import {
  Badge,
  Button,
  ResponsiveMenu,
  ResponsiveMenuContent,
  ResponsiveMenuItem,
  ResponsiveMenuTrigger,
} from '@decksmith/web-ui';

import { resolveCardSort } from './card-sort';

/** One lucide icon per sort criterion (colocated: used only by this control). */
const SORT_ICONS: Record<CardSort, typeof Check> = {
  relevance: Sparkles,
  name: CaseSensitive,
  cmc: Gem,
  released: CalendarDays,
};

/**
 * Sort picker for the browse page. Built on {@link ResponsiveMenu} (the design
 * system's one-menu-two-shapes component: a dropdown anchored to the trigger on
 * desktop, a bottom sheet on mobile), so the keyboard, focus-management and
 * bottom-sheet behaviour come from the shared component rather than being
 * re-implemented. The trigger shows the current criterion in a badge.
 *
 * Offers the four contract-supported criteria (relevance, name, mana value, release
 * date), all ascending — directional sort is a later slice. `relevance` ranks against
 * the query text, so it is offered only when a query is present; with no explicit
 * sort the service defaults to relevance (with a query) or name, and this control
 * shows that effective default.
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
  // The sort the API actually applies, so the badge and the active marker never lie.
  const effective = resolveCardSort(value, hasQuery);

  return (
    <ResponsiveMenu>
      <ResponsiveMenuTrigger
        render={<Button variant="secondary" size="sm" startIcon={<ArrowUpDown />} />}
      >
        {t('cardBrowser.sortLabel')}
        <Badge
          size="sm"
          className="ml-1 border-0 bg-surface-raised px-2 font-body font-medium text-text"
        >
          {t(`cardBrowser.sorts.${effective}`)}
        </Badge>
      </ResponsiveMenuTrigger>
      <ResponsiveMenuContent
        title={t('cardBrowser.sort')}
        align="end"
        closeLabel={t('actions.close')}
      >
        {options.map((option) => {
          const Icon = SORT_ICONS[option];
          return (
            <ResponsiveMenuItem key={option} onClick={() => onChange(option)}>
              <Icon aria-hidden="true" className="size-4" />
              {t(`cardBrowser.sorts.${option}`)}
              {option === effective ? (
                <>
                  <span className="sr-only">{t('cardBrowser.sortCurrent')}</span>
                  <Check className="ml-auto size-4 text-accent-text" aria-hidden="true" />
                </>
              ) : null}
            </ResponsiveMenuItem>
          );
        })}
      </ResponsiveMenuContent>
    </ResponsiveMenu>
  );
}

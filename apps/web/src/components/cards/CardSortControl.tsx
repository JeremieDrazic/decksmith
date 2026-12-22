import { ArrowUpDown, CalendarDays, CaseSensitive, Check, Gem, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { CardSortSchema, type CardSort } from '@decksmith/schema/card/search';
import {
  Badge,
  BREAKPOINTS,
  Button,
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
  useMediaQuery,
} from '@decksmith/web-ui';

/** One lucide icon per sort criterion (colocated: used only by this control). */
const SORT_ICONS: Record<CardSort, typeof Check> = {
  relevance: Sparkles,
  name: CaseSensitive,
  cmc: Gem,
  released: CalendarDays,
};

/**
 * Sort picker for the browse page, mirroring the reviewed reference's
 * `BrowserSortControl`: a button showing the current criterion in a badge, opening a
 * popover (desktop) or bottom drawer (mobile) that lists the criteria with icons and a
 * check on the active one. Offers the four contract-supported criteria (relevance,
 * name, mana value, release date), all ascending — directional sort is a later slice.
 * `relevance` ranks against the query text, so it is offered only when a query is
 * present; with no explicit sort the service defaults to relevance (with a query) or
 * name, and this control shows that effective default.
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
  const wide = useMediaQuery(BREAKPOINTS.md);

  const options = CardSortSchema.options.filter(
    (option) => option !== CardSortSchema.enum.relevance || hasQuery
  );
  const effective =
    value !== undefined && options.includes(value)
      ? value
      : hasQuery
        ? CardSortSchema.enum.relevance
        : CardSortSchema.enum.name;

  const triggerContent = (
    <>
      <span>{t('cardBrowser.sortLabel')}</span>
      <Badge
        size="sm"
        className="ml-1 gap-1.5 border-0 bg-surface-raised px-2 font-body font-medium text-text [&_svg]:size-3"
      >
        {t(`cardBrowser.sorts.${effective}`)}
      </Badge>
    </>
  );

  const optionList = options.map((option) => {
    const Icon = SORT_ICONS[option];
    return { option, Icon, active: option === effective };
  });

  if (wide) {
    return (
      <Popover>
        <PopoverTrigger
          render={
            <Button variant="secondary" size="sm" startIcon={<ArrowUpDown />} className="pr-1.5" />
          }
          aria-label={t('cardBrowser.sort')}
          aria-description={t(`cardBrowser.sorts.${effective}`)}
        >
          {triggerContent}
        </PopoverTrigger>
        <PopoverContent align="end" className="w-64 space-y-3">
          <PopoverTitle>{t('cardBrowser.sort')}</PopoverTitle>
          <div role="group" aria-label={t('cardBrowser.sortBy')} className="space-y-0.5">
            {optionList.map(({ option, Icon, active }) => (
              <PopoverClose
                key={option}
                render={
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full justify-start gap-2 px-2 [&_[data-slot=button-content]]:w-full aria-pressed:bg-surface-hover aria-pressed:text-accent-text"
                  />
                }
                aria-pressed={active}
                onClick={() => onChange(option)}
              >
                <Icon aria-hidden="true" className="size-4" />
                {t(`cardBrowser.sorts.${option}`)}
                {active ? <Check className="ml-auto size-3" aria-hidden="true" /> : null}
              </PopoverClose>
            ))}
          </div>
        </PopoverContent>
      </Popover>
    );
  }

  return (
    <Drawer side="bottom">
      <DrawerTrigger
        render={
          <Button
            variant="secondary"
            size="lg"
            startIcon={<ArrowUpDown />}
            className="px-2"
            aria-label={`${t('cardBrowser.sort')} · ${t(`cardBrowser.sorts.${effective}`)}`}
          />
        }
      >
        {triggerContent}
      </DrawerTrigger>
      <DrawerContent closeLabel={t('actions.close')}>
        <DrawerTitle className="mb-3">{t('cardBrowser.sort')}</DrawerTitle>
        <DrawerBody className="space-y-1">
          {optionList.map(({ option, Icon, active }) => (
            <DrawerClose
              key={option}
              render={
                <Button
                  variant="ghost"
                  size="lg"
                  className="min-h-12 w-full justify-start aria-pressed:bg-surface aria-pressed:text-accent-text [&_[data-slot=button-content]]:w-full"
                />
              }
              aria-pressed={active}
              onClick={() => onChange(option)}
            >
              <Icon aria-hidden="true" className="size-4" />
              {t(`cardBrowser.sorts.${option}`)}
              {active ? <Check className="ml-auto size-4" aria-hidden="true" /> : null}
            </DrawerClose>
          ))}
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}

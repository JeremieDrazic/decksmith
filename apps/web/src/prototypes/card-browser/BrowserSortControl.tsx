import { ArrowDown, ArrowUp, ArrowUpDown, Check } from 'lucide-react';
import {
  Button,
  Badge,
  Popover,
  PopoverContent,
  PopoverTrigger,
  PopoverTitle,
  PopoverClose,
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
} from '@decksmith/web-ui';
import type { BrowserBindings } from './use-browser-controller/use-browser-controller';
import { SORTS } from './sorts';
import { SORT_ICONS } from './sort-icons';
import { BrowserSortDirection } from './BrowserSortDirection';
/** Presents sort criteria directly and preserves direction across criterion changes. */
export function BrowserSortControl({ model }: { model: BrowserBindings }) {
  const { t, filters, setFilters, descending, view, wide } = model;
  const Direction = descending ? ArrowDown : ArrowUp;
  const sortButtonContent = (
    <>
      <span>{t('cardBrowser.sortLabel')}</span>
      <Badge
        size={wide ? 'sm' : 'md'}
        className="ml-1 gap-1.5 border-0 bg-surface-raised px-2 font-body font-medium text-text [&_svg]:size-3"
      >
        {t(`cardBrowser.sorts.${filters.sort}`)}
        <Direction aria-hidden="true" />
      </Badge>
    </>
  );
  return (
    <>
      {' '}
      {wide ? (
        view === 'table' ? null : (
          <Popover>
            <PopoverTrigger
              render={
                <Button
                  variant="secondary"
                  size="sm"
                  startIcon={<ArrowUpDown />}
                  className="pr-1.5"
                />
              }
              aria-label={t('cardBrowser.sort')}
              aria-description={`${t(`cardBrowser.sorts.${filters.sort}`)} · ${t(descending ? 'cardBrowser.descending' : 'cardBrowser.ascending')}`}
            >
              {sortButtonContent}
            </PopoverTrigger>
            <PopoverContent align="end" className="w-64 space-y-3">
              <PopoverTitle>{t('cardBrowser.sort')}</PopoverTitle>
              <BrowserSortDirection model={model} />
              <div role="group" aria-label={t('cardBrowser.sortBy')} className="space-y-0.5">
                {SORTS.map((sort) => {
                  const Icon = SORT_ICONS[sort];
                  return (
                    <PopoverClose
                      key={sort}
                      render={
                        <Button
                          variant="ghost"
                          size="sm"
                          className="w-full justify-start gap-2 px-2 [&_[data-slot=button-content]]:w-full aria-pressed:bg-surface-hover aria-pressed:text-accent-text"
                        />
                      }
                      aria-pressed={filters.sort === sort}
                      onClick={() => setFilters({ ...filters, sort })}
                    >
                      <Icon aria-hidden="true" className="size-4" />
                      {t(`cardBrowser.sorts.${sort}`)}
                      {filters.sort === sort ? (
                        <Check className="ml-auto size-3" aria-hidden="true" />
                      ) : null}
                    </PopoverClose>
                  );
                })}
              </div>
            </PopoverContent>
          </Popover>
        )
      ) : (
        <Drawer side="bottom">
          <DrawerTrigger
            render={
              <Button
                variant="secondary"
                size="lg"
                startIcon={<ArrowUpDown />}
                className="px-2"
                aria-label={`${t('cardBrowser.sort')} · ${t(`cardBrowser.sorts.${filters.sort}`)} · ${t(descending ? 'cardBrowser.descending' : 'cardBrowser.ascending')}`}
              />
            }
          >
            {sortButtonContent}
          </DrawerTrigger>
          <DrawerContent closeLabel={t('actions.close')}>
            <DrawerTitle className="mb-3">{t('cardBrowser.sort')}</DrawerTitle>
            <BrowserSortDirection model={model} />
            <DrawerBody className="mt-3 space-y-1">
              {SORTS.map((sort) => {
                const Icon = SORT_ICONS[sort];
                return (
                  <DrawerClose
                    key={sort}
                    render={
                      <Button
                        variant="ghost"
                        size="lg"
                        className="min-h-12 w-full justify-start aria-pressed:bg-surface aria-pressed:text-accent-text [&_[data-slot=button-content]]:w-full"
                      />
                    }
                    aria-pressed={filters.sort === sort}
                    onClick={() => {
                      if (sort !== filters.sort) setFilters({ ...filters, sort });
                    }}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                    {t(`cardBrowser.sorts.${sort}`)}
                    {sort === filters.sort ? (
                      <Check className="ml-auto size-4" aria-hidden="true" />
                    ) : null}
                  </DrawerClose>
                );
              })}
            </DrawerBody>
          </DrawerContent>
        </Drawer>
      )}
    </>
  );
}

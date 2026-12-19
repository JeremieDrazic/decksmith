import { useRef } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import {
  Button,
  Badge,
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerTitle,
  DrawerTrigger,
  IconButton,
  Text,
} from '@decksmith/web-ui';
import { BrowserFilterControls } from './BrowserFilterControls';
import type { BrowserBindings } from './use-browser-controller/use-browser-controller';

/** Keeps filter-sheet actions outside its scrollable body and announces result counts. */
export function BrowserFilterPanel({ model }: { model: BrowserBindings }) {
  const {
    t,
    filters,
    setFilters,
    wide,
    results,
    activeFilters,
    priceRangeInvalid,
    unfiltered,
    recoverFilters,
    removeLabel,
  } = model;
  const priceRangeOnOpen = useRef(filters.criteria);
  return (
    <Drawer
      side={wide ? 'right' : 'bottom'}
      onOpenChange={(open) => {
        if (open) priceRangeOnOpen.current = filters.criteria;
        else if (priceRangeInvalid) {
          // Invalid price input must not survive dismissal with its explanation hidden.
          setFilters({
            ...filters,
            criteria: {
              ...filters.criteria,
              minimumPrice: priceRangeOnOpen.current?.minimumPrice ?? '',
              maximumPrice: priceRangeOnOpen.current?.maximumPrice ?? '',
            },
          });
        }
      }}
    >
      <DrawerTrigger
        render={
          <Button
            variant="secondary"
            startIcon={<SlidersHorizontal />}
            aria-label={t('cardBrowser.filters')}
            aria-description={
              activeFilters ? t('cardBrowser.activeFilters', { count: activeFilters }) : undefined
            }
            size="sm"
            className="relative min-h-11 min-w-11 shrink-0 px-3 md:min-h-0"
          />
        }
      >
        <span className={wide ? '' : 'sr-only'}>
          {t('cardBrowser.filters')}
          {activeFilters ? ` (${activeFilters})` : ''}
        </span>
        {!wide && activeFilters > 0 ? (
          <Badge
            size="sm"
            aria-hidden="true"
            className="pointer-events-none absolute -top-1 -right-1 size-4 justify-center border-0 bg-accent px-0 text-on-accent ring-2 ring-surface"
          >
            {activeFilters}
          </Badge>
        ) : null}
      </DrawerTrigger>
      <DrawerContent
        closeLabel={t('actions.close')}
        showCloseButton={false}
        className={wide ? undefined : 'px-5 pt-6 pb-4'}
      >
        <div className="mb-3 flex items-start justify-between gap-3">
          <DrawerTitle>{t('cardBrowser.filters')}</DrawerTitle>
          <Text role="status" size="xs" tone="muted" className="ml-auto pt-1">
            {results.length === 0
              ? t('cardBrowser.noResults')
              : t('cardBrowser.resultCount', { count: results.length })}
          </Text>
          {wide ? (
            <DrawerClose
              render={
                <IconButton
                  icon={<X />}
                  aria-label={t('cardBrowser.closeFilters')}
                  size={wide ? 'sm' : 'lg'}
                  className="min-h-11 min-w-11 md:min-h-0 md:min-w-8"
                />
              }
            />
          ) : null}
        </div>
        <DrawerBody className="scroll-py-3 pb-3">
          <BrowserFilterControls
            filters={filters}
            onChange={setFilters}
            advanced
            priceRangeInvalid={priceRangeInvalid}
          />
        </DrawerBody>
        <DrawerFooter className="mt-3 items-center border-t border-border-subtle pt-3">
          {recoverFilters ? null : (
            <Button
              variant="ghost"
              onClick={() => setFilters(unfiltered)}
              size="sm"
              className="min-h-11 px-2 md:min-h-0"
            >
              {t('cardBrowser.reset')}
            </Button>
          )}
          <DrawerClose
            render={
              <Button size="sm" className="min-h-11 px-3 md:min-h-0" disabled={priceRangeInvalid} />
            }
            onClick={() => {
              if (recoverFilters) setFilters(unfiltered);
            }}
          >
            {recoverFilters ? removeLabel : t('cardBrowser.showResults', { count: results.length })}
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

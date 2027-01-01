import { X } from 'lucide-react';
import { memo, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Button,
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  IconButton,
} from '@decksmith/web-ui';

import type { CardSet } from '@decksmith/schema/card/sets';

import type { CardFilters } from './card-filters.types';
import { CardFilterControls } from './CardFilterControls';
import { CardFilterResultStatus } from './CardFilterResultStatus';
import { CardFiltersTrigger } from './CardFiltersTrigger';
import { countActiveFilters } from './count-active-filters/count-active-filters';

/**
 * The "Filters" entry point, mirroring the reviewed reference (`BrowserFilterPanel`):
 * a button (with an active-count badge) opening a drawer — from the right on wide
 * viewports, from the bottom on narrow ones — that holds the full filter controls and
 * a footer to reset or confirm. Keeps the actions outside the scrollable body and
 * announces the live result count.
 *
 * @param filters - The active filter state (colours, rarity, …).
 * @param onFiltersChange - Called with the fields that changed (a patch), never the whole state.
 * @param onReset - Clears every filter.
 * @param resultCount - The number of results the current filters produce.
 * @param sets - The set list for the edition picker (server data the route fetches).
 * @param keywords - The keyword vocabulary for the keyword picker (server data the route fetches).
 * @param wide - The seeded viewport shape (from the route), not a local media query, so
 *   the trigger and drawer side never flash the mobile shape on a desktop reload.
 */
export const CardFilterDrawer = memo(function CardFilterDrawer({
  filters,
  onFiltersChange,
  onReset,
  resultCount,
  sets,
  keywords,
  wide,
}: {
  filters: CardFilters;
  onFiltersChange: (patch: Partial<CardFilters>) => void;
  onReset: () => void;
  resultCount: number;
  sets: CardSet[];
  keywords: string[];
  wide: boolean;
}) {
  const { t } = useTranslation('common');
  const activeCount = countActiveFilters(filters);
  // Resetting unmounts the Reset button (active count hits zero); move focus to the
  // always-present confirm button so it never falls to the document body (WCAG 2.4.3).
  const showResultsRef = useRef<HTMLButtonElement>(null);

  return (
    <Drawer side={wide ? 'right' : 'bottom'}>
      <DrawerTrigger render={<CardFiltersTrigger activeCount={activeCount} wide={wide} />} />
      <DrawerContent closeLabel={t('actions.close')} showCloseButton={false}>
        {/* On a sub-page its breadcrumb ("Filters › Keyword") takes this bar's place, and the count
            stays in the Show button below. */}
        <DrawerHeader>
          <DrawerTitle>{t('cardBrowser.filters')}</DrawerTitle>
          <CardFilterResultStatus resultCount={resultCount} />
          {wide ? (
            <DrawerClose
              render={
                <IconButton icon={<X />} aria-label={t('cardBrowser.closeFilters')} size="sm" />
              }
            />
          ) : null}
        </DrawerHeader>
        <DrawerBody className="scroll-py-3">
          <CardFilterControls
            filters={filters}
            onFiltersChange={onFiltersChange}
            sets={sets}
            keywords={keywords}
            wide={wide}
          />
        </DrawerBody>
        <DrawerFooter variant="bar">
          {activeCount > 0 ? (
            <Button
              variant="ghost"
              onClick={() => {
                onReset();
                showResultsRef.current?.focus();
              }}
              size="sm"
              touch
              className="px-2"
            >
              {t('cardBrowser.reset')}
            </Button>
          ) : null}
          <DrawerClose render={<Button ref={showResultsRef} size="sm" touch className="px-3" />}>
            {t('cardBrowser.showResults', { count: resultCount })}
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
});

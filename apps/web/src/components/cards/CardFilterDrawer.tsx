import { SlidersHorizontal, X } from 'lucide-react';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Badge,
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
  Text,
} from '@decksmith/web-ui';

import type { CardSet } from '@decksmith/schema/card/sets';

import type { CardFilters } from './card-filters.types';
import { CardFilterControls } from './CardFilterControls';

/**
 * The "Filters" entry point, mirroring the reviewed reference (`BrowserFilterPanel`):
 * a button (with an active-count badge) opening a drawer — from the right on wide
 * viewports, from the bottom on narrow ones — that holds the full filter controls and
 * a footer to reset or confirm. Keeps the actions outside the scrollable body and
 * announces the live result count.
 *
 * @param filters - The active filter state (colours, rarity, …).
 * @param onFiltersChange - Called with the next filter state.
 * @param onReset - Clears every filter.
 * @param resultCount - The number of results the current filters produce.
 * @param sets - The set list for the edition picker (server data the route fetches).
 * @param keywords - The keyword vocabulary for the keyword picker (server data the route fetches).
 * @param wide - The seeded viewport shape (from the route), not a local media query, so
 *   the trigger and drawer side never flash the mobile shape on a desktop reload.
 * @param open - Whether the drawer is open, when the caller opens it from elsewhere too (a
 *   filter chip). Omit both `open` and `onOpenChange` to leave the drawer to its trigger.
 * @param onOpenChange - Called when the drawer opens or closes.
 */
export function CardFilterDrawer({
  filters,
  onFiltersChange,
  onReset,
  resultCount,
  sets,
  keywords,
  wide,
  open,
  onOpenChange,
}: {
  filters: CardFilters;
  onFiltersChange: (filters: CardFilters) => void;
  onReset: () => void;
  resultCount: number;
  sets: CardSet[];
  keywords: string[];
  wide: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const { t } = useTranslation('common');
  const hasManaFilter = filters.cmcMin !== undefined || filters.cmcMax !== undefined;
  const activeCount =
    filters.colors.length +
    (filters.identity.length > 0 ? 1 : 0) +
    (filters.cardType && filters.cardType.length > 0 ? 1 : 0) +
    (filters.oracle ? 1 : 0) +
    filters.rarities.length +
    (hasManaFilter ? 1 : 0) +
    (filters.formats ?? []).length +
    filters.sets.length +
    (filters.finishes ?? []).length +
    (filters.keywords?.length ?? 0);
  // Resetting unmounts the Reset button (active count hits zero); move focus to the
  // always-present confirm button so it never falls to the document body (WCAG 2.4.3).
  const showResultsRef = useRef<HTMLButtonElement>(null);

  return (
    <Drawer side={wide ? 'right' : 'bottom'} open={open} onOpenChange={onOpenChange}>
      <DrawerTrigger
        render={
          <Button
            variant="secondary"
            startIcon={<SlidersHorizontal />}
            // The active count lives in the accessible name (not an aria-hidden badge or a
            // patchily-supported aria-description), so AT announces "Filters, 2 active filters".
            aria-label={
              activeCount > 0
                ? t('cardBrowser.filtersWithCount', { count: activeCount })
                : t('cardBrowser.filters')
            }
            size="sm"
            touch
            className="relative shrink-0 px-3"
          />
        }
      >
        <span className={wide ? '' : 'sr-only'}>{t('cardBrowser.filters')}</span>
        {activeCount > 0 ? (
          <Badge
            variant="count"
            size="sm"
            aria-hidden="true"
            className="pointer-events-none absolute -top-1 -right-1 ring-2 ring-surface"
          >
            {activeCount}
          </Badge>
        ) : null}
      </DrawerTrigger>
      <DrawerContent closeLabel={t('actions.close')} showCloseButton={false}>
        {/* On a sub-page its breadcrumb ("Filters › Keyword") takes this bar's place, and the count
            stays in the Show button below. */}
        <DrawerHeader>
          <DrawerTitle>{t('cardBrowser.filters')}</DrawerTitle>
          <Text role="status" className="sr-only">
            {resultCount === 0
              ? t('cardBrowser.noResults')
              : t('cardBrowser.resultCount', { count: resultCount })}
          </Text>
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
}

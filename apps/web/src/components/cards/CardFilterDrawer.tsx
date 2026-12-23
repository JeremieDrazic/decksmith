import { SlidersHorizontal, X } from 'lucide-react';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';

import type { Color, Rarity } from '@decksmith/schema/primitives/enums';
import {
  Badge,
  Button,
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

import { CardFilterControls } from './CardFilterControls';

/**
 * The "Filters" entry point, mirroring the reviewed reference (`BrowserFilterPanel`):
 * a button (with an active-count badge) opening a drawer — from the right on wide
 * viewports, from the bottom on narrow ones — that holds the full filter controls and
 * a footer to reset or confirm. Keeps the actions outside the scrollable body and
 * announces the live result count.
 *
 * @param colors - Selected colours.
 * @param rarity - Selected rarity, or '' for all.
 * @param onColorsChange - Called with the next colour selection.
 * @param onRarityChange - Called with the next rarity ('' clears it).
 * @param onReset - Clears every filter.
 * @param resultCount - The number of results the current filters produce.
 * @param wide - The seeded viewport shape (from the route), not a local media query, so
 *   the trigger and drawer side never flash the mobile shape on a desktop reload.
 */
export function CardFilterDrawer({
  colors,
  rarity,
  onColorsChange,
  onRarityChange,
  onReset,
  resultCount,
  wide,
}: {
  colors: Color[];
  rarity: Rarity | '';
  onColorsChange: (colors: Color[]) => void;
  onRarityChange: (rarity: Rarity | '') => void;
  onReset: () => void;
  resultCount: number;
  wide: boolean;
}) {
  const { t } = useTranslation('common');
  const activeCount = colors.length + (rarity === '' ? 0 : 1);
  // Resetting unmounts the Reset button (active count hits zero); move focus to the
  // always-present confirm button so it never falls to the document body (WCAG 2.4.3).
  const showResultsRef = useRef<HTMLButtonElement>(null);

  return (
    <Drawer side={wide ? 'right' : 'bottom'}>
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
            className="relative min-h-11 min-w-11 shrink-0 px-3 md:min-h-0"
          />
        }
      >
        <span className={wide ? '' : 'sr-only'}>{t('cardBrowser.filters')}</span>
        {activeCount > 0 ? (
          <Badge
            size="sm"
            aria-hidden="true"
            className="pointer-events-none absolute -top-1 -right-1 size-4 justify-center border-0 bg-accent px-0 text-on-accent ring-2 ring-surface"
          >
            {activeCount}
          </Badge>
        ) : null}
      </DrawerTrigger>
      <DrawerContent closeLabel={t('actions.close')} showCloseButton={false}>
        <div className="mb-3 flex items-start justify-between gap-3">
          <DrawerTitle>{t('cardBrowser.filters')}</DrawerTitle>
          <Text role="status" size="xs" tone="muted" className="ml-auto pt-1">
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
        </div>
        <DrawerBody className="scroll-py-3 pb-3">
          <CardFilterControls
            colors={colors}
            rarity={rarity}
            onColorsChange={onColorsChange}
            onRarityChange={onRarityChange}
            wide={wide}
          />
        </DrawerBody>
        <DrawerFooter className="mt-3 items-center border-t border-border-subtle pt-3">
          {activeCount > 0 ? (
            <Button
              variant="ghost"
              onClick={() => {
                onReset();
                showResultsRef.current?.focus();
              }}
              size="sm"
              className="min-h-11 px-2 md:min-h-0"
            >
              {t('cardBrowser.reset')}
            </Button>
          ) : null}
          <DrawerClose
            render={<Button ref={showResultsRef} size="sm" className="min-h-11 px-3 md:min-h-0" />}
          >
            {t('cardBrowser.showResults', { count: resultCount })}
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

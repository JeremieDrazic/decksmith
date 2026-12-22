import { SlidersHorizontal } from 'lucide-react';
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
} from '@decksmith/web-ui';

import { CardFilters } from './CardFilters';

/**
 * Mobile entry point to the filters: a trigger button (with an active-filter count
 * badge) opening a bottom sheet that holds the shared {@link CardFilters}. Filters
 * apply live as they change; the footer button just dismisses the sheet. Rendered
 * only below the desktop breakpoint — desktop shows the filters inline.
 *
 * @param colors - Selected colours.
 * @param rarities - Selected rarities.
 * @param onColorsChange - Called with the next colour selection.
 * @param onRaritiesChange - Called with the next rarity selection.
 * @param onReset - Clears every filter.
 * @param resultCount - Current match count, shown on the dismiss button when known.
 */
export function CardFilterSheet({
  colors,
  rarities,
  onColorsChange,
  onRaritiesChange,
  onReset,
  resultCount,
}: {
  colors: Color[];
  rarities: Rarity[];
  onColorsChange: (colors: Color[]) => void;
  onRaritiesChange: (rarities: Rarity[]) => void;
  onReset: () => void;
  resultCount?: number;
}) {
  const { t } = useTranslation('common');
  const activeCount = colors.length + rarities.length;

  return (
    <Drawer side="bottom">
      <DrawerTrigger
        render={
          <Button
            variant="secondary"
            startIcon={<SlidersHorizontal />}
            size="lg"
            className="relative min-h-11"
            aria-description={
              activeCount > 0 ? t('cardBrowser.activeFilters', { count: activeCount }) : undefined
            }
          />
        }
      >
        {t('cardBrowser.filters')}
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
      <DrawerContent
        closeLabel={t('actions.close')}
        showCloseButton={false}
        className="px-5 pt-6 pb-4"
      >
        <DrawerTitle className="mb-3">{t('cardBrowser.filters')}</DrawerTitle>
        <DrawerBody className="scroll-py-3 pb-3">
          <CardFilters
            colors={colors}
            rarities={rarities}
            onColorsChange={onColorsChange}
            onRaritiesChange={onRaritiesChange}
            onReset={onReset}
          />
        </DrawerBody>
        <DrawerFooter className="mt-3 items-center border-t border-border-subtle pt-3">
          <DrawerClose render={<Button size="lg" className="min-h-11 w-full" />}>
            {resultCount === undefined
              ? t('cardBrowser.filters')
              : t('cardBrowser.showResults', { count: resultCount })}
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

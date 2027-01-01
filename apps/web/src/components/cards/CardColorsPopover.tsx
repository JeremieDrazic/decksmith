import { Palette } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import type { Color } from '@decksmith/schema/primitives/enums';
import { Button, Popover, PopoverContent, PopoverTitle, PopoverTrigger } from '@decksmith/web-ui';

import { CardColorToggles } from './CardColorToggles';

/**
 * The colours quick filter of the wide search bar: a button that opens the colour toggles in a
 * popover. The button's accessible name carries the number of selected colours, so assistive
 * technology announces "Colours, 2 selected" without relying on the chips elsewhere.
 *
 * Its own component, with only the two props it reads: the bar renders for every filter change and
 * for every new result count, and this popover only for a colour change. Written inline in the
 * bar's JSX, it was rebuilt with the rest of it (ADR-0037: what the compiler skips follows the
 * shape of the code).
 *
 * Purely presentational; the caller owns the URL and resets page to 1 on change.
 *
 * @param colors - Selected colours.
 * @param onColorsChange - Called with the next colour selection.
 */
export function CardColorsPopover({
  colors,
  onColorsChange,
}: {
  colors: Color[];
  onColorsChange: (colors: Color[]) => void;
}) {
  const { t } = useTranslation('common');

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            startIcon={<Palette />}
            size="sm"
            aria-label={
              colors.length > 0
                ? t('cardBrowser.colorsWithCount', { count: colors.length })
                : t('cardBrowser.colorsLabel')
            }
          />
        }
      >
        <span className="hidden sm:inline">{t('cardBrowser.colorsLabel')}</span>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto max-w-[calc(100vw-1rem)] p-3">
        <PopoverTitle>{t('cardBrowser.colorsLabel')}</PopoverTitle>
        <CardColorToggles colors={colors} onColorsChange={onColorsChange} className="min-w-0" />
      </PopoverContent>
    </Popover>
  );
}

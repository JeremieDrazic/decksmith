import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { ColorSchema, type Color } from '@decksmith/schema/primitives/enums';
import { ManaSymbol, ToggleGroup, ToggleGroupItem } from '@decksmith/web-ui';

/**
 * The WUBRG colour toggles for the browse filters: a multi-select group where each
 * selected colour adds to the API's `colors` array (matching *any* selected colour).
 * Carries its own `aria-label`, so it stands alone in the desktop colours popover; the
 * full filter panel ({@link CardFilterControls}) adds a visible label and help text
 * around it.
 *
 * Purely presentational; the caller owns the URL and resets page to 1 on change.
 *
 * @param colors - Selected colours.
 * @param onColorsChange - Called with the next colour selection.
 * @param className - Optional wrapper class (e.g. `min-w-0` so the group wraps inside a
 *   constrained popover).
 */
export function CardColorToggles({
  colors,
  onColorsChange,
  className,
}: {
  colors: Color[];
  onColorsChange: (colors: Color[]) => void;
  className?: string;
}) {
  const { t } = useTranslation('common');

  return (
    <div className={className}>
      <ToggleGroup
        multiple
        value={colors}
        onValueChange={(next) => onColorsChange(next as Color[])}
        aria-label={t('cardBrowser.colorsLabel')}
        spacing={1}
        className="flex-wrap"
      >
        {ColorSchema.options.map((color) => (
          <ToggleGroupItem
            key={color}
            value={color}
            aria-label={t(`cardBrowser.colors.${color}`)}
            className="relative size-11 min-h-11 min-w-11 p-0 md:size-9 md:min-h-0 md:min-w-0"
          >
            <span aria-hidden="true" className="flex items-center justify-center">
              <ManaSymbol symbol={color} size="md" />
            </span>
            {colors.includes(color) ? (
              <span
                aria-hidden="true"
                className="absolute -right-0.5 -bottom-0.5 grid size-3.5 place-items-center rounded-full bg-accent text-on-accent"
              >
                <Check className="size-2.5!" strokeWidth={3} />
              </span>
            ) : null}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}

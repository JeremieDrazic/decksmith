import { Check } from 'lucide-react';
import { memo } from 'react';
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
 * @param labelId - Id of the visible heading naming the group (`aria-labelledby`); without one the
 *   group names itself.
 * @param className - Optional wrapper class (e.g. `min-w-0` so the group wraps inside a
 *   constrained popover).
 */
export const CardColorToggles = memo(function CardColorToggles({
  colors,
  onColorsChange,
  labelId,
  className,
}: {
  colors: Color[];
  onColorsChange: (colors: Color[]) => void;
  labelId?: string;
  className?: string;
}) {
  const { t } = useTranslation('common');

  return (
    <div className={className}>
      <ToggleGroup
        multiple
        value={colors}
        onValueChange={(next) => onColorsChange(next as Color[])}
        aria-labelledby={labelId}
        aria-label={labelId ? undefined : t('cardBrowser.colorsLabel')}
        spacing={1}
        className="flex-wrap"
      >
        {ColorSchema.options.map((color) => (
          <ToggleGroupItem
            key={color}
            value={color}
            aria-label={t(`cardBrowser.colors.${color}`)}
            square
            touch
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
});

import { Check } from 'lucide-react';
import { memo } from 'react';
import { useTranslation } from 'react-i18next';

import { ColorSchema, type Color } from '@decksmith/schema/primitives/enums';
import { ManaSymbol, ToggleGroup, ToggleGroupItem } from '@decksmith/web-ui';

/**
 * The colour-identity toggles for the browse filters: a multi-select WUBRG + colourless
 * group. Unlike {@link CardColorToggles} (which matches *any* chosen colour), identity is
 * the Commander sense — a card is kept when its identity is a *subset* of the selection,
 * and colourless cards fit any selection. Colourless (`C`) is mutually exclusive with the
 * five colours: choosing it clears the rest (and vice versa), because "colourless" is not
 * a sixth colour to combine. The caller maps `C` to an empty allowed set at the API.
 *
 * Purely presentational; the caller owns the URL and resets page to 1 on change.
 *
 * @param identity - Selected identity colours (empty = no identity filter).
 * @param onIdentityChange - Called with the next selection (`C` exclusivity already applied).
 * @param describedBy - Id of help text describing the group (the colourless-exclusivity
 *   rule); wired as `aria-describedby` so a screen reader announces it with the group.
 * @param labelId - Id of the visible heading naming the group (`aria-labelledby`); without one the
 *   group names itself.
 * @param className - Optional wrapper class.
 */
export const CardIdentityToggles = memo(function CardIdentityToggles({
  identity,
  onIdentityChange,
  describedBy,
  labelId,
  className,
}: {
  identity: Color[];
  onIdentityChange: (identity: Color[]) => void;
  describedBy?: string;
  labelId?: string;
  className?: string;
}) {
  const { t } = useTranslation('common');

  return (
    <div className={className}>
      <ToggleGroup
        multiple
        value={identity}
        onValueChange={(next) => {
          // Colourless is exclusive: selecting it collapses to `['C']`; any colour
          // selection drops `C`.
          const selected =
            next.includes('C') && !identity.includes('C')
              ? ['C']
              : next.filter((color) => color !== 'C');
          onIdentityChange(selected as Color[]);
        }}
        aria-labelledby={labelId}
        aria-label={labelId ? undefined : t('cardBrowser.criteria.identity')}
        aria-describedby={describedBy}
        spacing={1}
        className="flex-wrap"
      >
        {ColorSchema.options.map((color) => (
          <ToggleGroupItem
            key={color}
            value={color}
            aria-label={t('cardBrowser.identityColor', { color: t(`cardBrowser.colors.${color}`) })}
            square
            touch
          >
            <span aria-hidden="true" className="flex items-center justify-center">
              <ManaSymbol symbol={color} size="md" />
            </span>
            {identity.includes(color) ? (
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

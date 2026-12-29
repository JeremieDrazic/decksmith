import { cva, type VariantProps } from 'class-variance-authority';
import { X } from 'lucide-react';
import type * as React from 'react';

import { cn } from '../../lib/cn';
import { CONTROL_HEIGHT } from '../../lib/sizing/control-height';
import { CONTROL_TEXT } from '../../lib/sizing/control-text';
import { ICON_INLINE } from '../../lib/sizing/icon-inline';

const filterChipVariants = cva(
  [
    'inline-flex max-w-full min-w-0 items-stretch',
    'rounded-badge border border-accent-border bg-accent-subtle text-text',
  ],
  {
    variants: {
      size: {
        sm: [CONTROL_HEIGHT.sm, CONTROL_TEXT.sm, ICON_INLINE.sm],
        md: [CONTROL_HEIGHT.md, CONTROL_TEXT.md, ICON_INLINE.md],
        lg: [CONTROL_HEIGHT.lg, CONTROL_TEXT.lg, ICON_INLINE.lg],
      },
    },
    defaultVariants: { size: 'md' },
  }
);

/** The two parts of the chip are buttons side by side: each draws its focus ring inside itself. */
const PART =
  'rounded-badge outline-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-border-focus';

export type FilterChipProps = Omit<React.ComponentProps<'span'>, 'children'> &
  VariantProps<typeof filterChipVariants> & {
    /**
     * The criterion, as shown before the value, with its localised punctuation ("Rarity:",
     * "Rareté :"). Quiet; the value carries the weight.
     */
    criterion: string;
    /** The filter's value ("Rare"). */
    value: string;
    /** A leading icon that says something about the value (a mana pip, a rarity glyph). */
    icon?: React.ReactNode;
    /**
     * Opens where the filter is edited. Without it the chip's text is not interactive and only the
     * remove button acts.
     */
    onOpen?: () => void;
    onRemove: () => void;
    /**
     * Accessible name of the remove button, with the criterion and the value ("Remove Rarity:
     * Rare"): without `onOpen` it is the only control naming the filter. Provide a localised string.
     */
    removeLabel: string;
  };

/**
 * A **filter chip**: one active filter above the results, read as `Criterion: Value` — a quiet
 * criterion, a prominent value, an optional leading icon. Pressing the text opens where the filter
 * is edited (`onOpen`); the cross removes only this filter. Not a value inside a field (that is
 * `Chip`), not a user tag (`Tag`).
 *
 * Its `size` is the control size of the surrounding bar: 32 / 36 / 44px. The remove target is a
 * square as tall as the chip, so never under 24px (WCAG 2.5.8). Long values truncate; the full
 * text stays in the accessible name and the native tooltip (and in the Filters panel it opens).
 *
 * The caller owns the row: wrap the chips in a named group ("Active filters"), and when a removal
 * unmounts the focused button, move focus somewhere that stays (the row, or the results when it
 * was the last chip) so it never falls to the page (WCAG 2.4.3).
 *
 * @example
 * <FilterChip
 *   criterion="Rarity:"
 *   value="Rare"
 *   icon={<RarityBadge rarity="rare" aria-hidden="true" />}
 *   onOpen={openFilters}
 *   onRemove={() => removeRarity('rare')}
 *   removeLabel="Remove Rarity: Rare"
 * />
 */
export function FilterChip({
  className,
  size,
  criterion,
  value,
  icon,
  onOpen,
  onRemove,
  removeLabel,
  ...props
}: FilterChipProps) {
  const text = `${criterion} ${value}`;
  const content = (
    <>
      {icon ? (
        <span aria-hidden="true" className="flex shrink-0 items-center">
          {icon}
        </span>
      ) : null}
      {/* The criterion stays whole; only the value truncates. */}
      <span className="shrink-0 text-text-muted">{criterion}</span>
      <span className="min-w-0 truncate font-semibold">{value}</span>
    </>
  );
  const textPart = 'flex min-w-0 items-center gap-1 pr-1 pl-2.5 [&>[aria-hidden]]:mr-0.5';
  return (
    <span
      data-slot="filter-chip"
      className={cn(filterChipVariants({ size }), className)}
      {...props}
    >
      {onOpen ? (
        <button
          type="button"
          title={text}
          aria-haspopup="dialog"
          onClick={onOpen}
          className={cn(textPart, PART, 'cursor-pointer hover:text-accent-text')}
        >
          {content}
        </button>
      ) : (
        <span title={text} className={textPart}>
          {content}
        </span>
      )}
      <button
        type="button"
        aria-label={removeLabel}
        onClick={onRemove}
        className={cn(
          PART,
          'grid aspect-square shrink-0 cursor-pointer place-items-center self-stretch text-text-muted hover:text-text'
        )}
      >
        <X className="size-3.5" aria-hidden="true" />
      </button>
    </span>
  );
}

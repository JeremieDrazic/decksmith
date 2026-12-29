import { X } from 'lucide-react';
import type * as React from 'react';

import { cn } from '../../lib/cn';
import { Text } from '../../typography/Text/Text';
import { Button } from '../Button';
import { ButtonGroup } from '../ButtonGroup';
import { Drawer, DrawerBody, DrawerContent, DrawerTitle, DrawerTrigger } from '../Drawer';
import { IconButton } from '../IconButton';
import { Popover, PopoverClose, PopoverContent, PopoverTitle, PopoverTrigger } from '../Popover';

/**
 * A chip whose value is one mana colour (`manaTone`): its outline and its cross take that colour,
 * both ≥ 3:1 per theme (WCAG 1.4.11). The text keeps the filter chip's colours: as text, several
 * mana colours would miss 4.5:1.
 */
const MANA_EDGE = {
  W: 'border-mtg-white-edge',
  U: 'border-mtg-blue-edge',
  B: 'border-mtg-black-edge',
  R: 'border-mtg-red-edge',
  G: 'border-mtg-green-edge',
  C: 'border-mtg-colorless-edge',
} as const;
const MANA_INK = {
  W: 'text-mtg-white-edge',
  U: 'text-mtg-blue-edge',
  B: 'text-mtg-black-edge',
  R: 'text-mtg-red-edge',
  G: 'text-mtg-green-edge',
  C: 'text-mtg-colorless-edge',
} as const;

export type FilterChipProps = {
  /**
   * The criterion, as shown before the value, with its localised punctuation ("Rarity:",
   * "Rareté :"). Quiet; the value carries the weight.
   */
  criterion: string;
  /** The filter's value ("Rare"). */
  value: string;
  /**
   * A leading glyph that says something about the value, sized by the chip (a gem in the
   * rarity's colour). Leave it out rather than add a generic pictogram.
   */
  icon?: React.ReactNode;
  /**
   * A leading MTG symbol that keeps its own size (a mana pip: `ManaSymbol` at `xs` in a `sm` chip,
   * `sm` otherwise). Not resized like `icon`, which would stretch the pip.
   */
  symbol?: React.ReactNode;
  /**
   * The mana colour the value is (a colour filter): the chip's outline and cross take that colour,
   * the rest of the look stays the filter chip's. Leave it out for any other filter.
   */
  manaTone?: keyof typeof MANA_EDGE;
  /** The control size of the bar the chip sits in: 32 / 36 / 44px. */
  size: 'sm' | 'md' | 'lg';
  /** Accessible name of the chip's main button ("Edit Rarity: Rare"). Provide a localised string. */
  editLabel: string;
  /** The editor's heading ("Edit Rarity"). */
  editorTitle: string;
  /**
   * The editor: the same control that edits this criterion in the filter panel. It opens anchored
   * to the chip (a popover), or as a bottom sheet when `sheet` is set (a phone).
   */
  editor: React.ReactNode;
  /** Accessible name of the editor's close button. */
  closeLabel: string;
  /** Opens the editor as a bottom sheet instead of a popover. Pass the seeded viewport shape. */
  sheet?: boolean;
  onRemove: () => void;
  /**
   * Accessible name of the remove button, with the criterion and the value ("Remove Rarity:
   * Rare"). Provide a localised string.
   */
  removeLabel: string;
};

/**
 * A **filter chip**: one active filter above the results, read as `Criterion: Value`, with a quiet
 * criterion and a prominent value, from the reviewed #229 exploration (`FilterChipExample`). It is
 * a `ButtonGroup`. The main button opens this filter's own editor (the filter panel's control for
 * this criterion), anchored to the chip on desktop and as a bottom sheet on a phone. The separate
 * cross removes only this filter. Not a value inside a field (`Chip`), not a user tag (`Tag`).
 *
 * The caller owns the row. Wrap the chips in a named group ("Active filters"), and when a removal
 * unmounts the focused cross, move focus somewhere that stays (the row, or the results when it
 * was the last chip), so it never falls to the page (WCAG 2.4.3).
 *
 * @example
 * <FilterChip
 *   size="sm"
 *   criterion="Rarity:"
 *   value="Rare"
 *   icon={<Gem className="text-rarity-rare" />}
 *   editLabel="Edit Rarity: Rare"
 *   editorTitle="Edit Rarity"
 *   editor={<RarityControl />}
 *   closeLabel="Close"
 *   onRemove={() => removeRarity('rare')}
 *   removeLabel="Remove Rarity: Rare"
 * />
 */
export function FilterChip({
  criterion,
  value,
  icon,
  symbol,
  manaTone,
  size,
  editLabel,
  editorTitle,
  editor,
  closeLabel,
  sheet = false,
  onRemove,
  removeLabel,
}: FilterChipProps) {
  const textSize = size === 'sm' ? 'xs' : 'sm';
  const edge = manaTone ? MANA_EDGE[manaTone] : undefined;
  const ink = manaTone ? MANA_INK[manaTone] : undefined;
  const main = (
    <Button
      size={size}
      variant="secondary"
      aria-label={editLabel}
      startIcon={icon}
      title={`${criterion} ${value}`}
      className={cn(
        'min-w-0 flex-1 justify-start bg-accent-subtle [&_[data-slot=button-content]]:max-w-full [&_[data-slot=button-content]]:min-w-0',
        edge
      )}
    >
      {symbol ? (
        // A flex box, so the symbol centres on the text instead of sitting on its baseline.
        <span aria-hidden="true" className="flex shrink-0 items-center">
          {symbol}
        </span>
      ) : null}
      {/* The criterion stays whole; only the value truncates. */}
      <Text size={textSize} tone="muted" weight="normal" className="shrink-0">
        {criterion}
      </Text>
      <Text size={textSize} weight="semibold" className="min-w-0 flex-1 truncate">
        {value}
      </Text>
    </Button>
  );
  return (
    // No group of its own: both buttons already say the criterion and the value, and the caller
    // names the row ("Active filters"); an unnamed group per chip would only add noise.
    <ButtonGroup data-slot="filter-chip" role="none" className="max-w-full">
      {sheet ? (
        <Drawer side="bottom">
          <DrawerTrigger render={main} />
          <DrawerContent closeLabel={closeLabel}>
            <DrawerTitle>{editorTitle}</DrawerTitle>
            <DrawerBody className="mt-3">{editor}</DrawerBody>
          </DrawerContent>
        </Drawer>
      ) : (
        <Popover>
          <PopoverTrigger render={main} />
          <PopoverContent align="start" className="w-80 max-w-[calc(100vw-2rem)]">
            <div className="mb-3 flex items-center justify-between gap-3">
              <PopoverTitle>{editorTitle}</PopoverTitle>
              <PopoverClose
                render={<IconButton size={size} aria-label={closeLabel} icon={<X />} />}
              />
            </div>
            {editor}
          </PopoverContent>
        </Popover>
      )}
      <IconButton
        size={size}
        variant="secondary"
        aria-label={removeLabel}
        icon={<X />}
        onClick={onRemove}
        className={cn('bg-accent-subtle', edge, ink)}
      />
    </ButtonGroup>
  );
}

import { Toggle as TogglePrimitive } from '@base-ui/react/toggle';
import { ToggleGroup as ToggleGroupPrimitive } from '@base-ui/react/toggle-group';
import { type VariantProps } from 'class-variance-authority';
import * as React from 'react';

import { cn } from '../../lib/cn';
import { toggleVariants } from '../Toggle/Toggle';

/** Gap between items, on Tailwind's spacing scale (0 = attached, ButtonGroup-like). */
export type ToggleGroupSpacing = 0 | 1 | 2 | 3 | 4;

// Static Tailwind classes per spacing step — avoids a runtime CSS var, which the
// "no CSS vars in components" rule prohibits (Tailwind can't see a dynamic var).
const GAP_CLASS: Record<ToggleGroupSpacing, string> = {
  0: 'gap-0',
  1: 'gap-1',
  2: 'gap-2',
  3: 'gap-3',
  4: 'gap-4',
};

// `fill`: equal items sharing the width, under one pressed indicator that slides between them. Its
// width and offsets are static classes keyed by the item count (no runtime CSS value); the offset
// follows the pressed item through `:has()`, so the slide needs no JavaScript.
const INDICATOR_WIDTH: Record<number, string> = { 2: 'w-1/2', 3: 'w-1/3', 4: 'w-1/4' };
const INDICATOR_OFFSET = [
  'group-has-[>[data-pressed]:nth-of-type(2)]/toggle-group:translate-x-full',
  'group-has-[>[data-pressed]:nth-of-type(3)]/toggle-group:translate-x-[200%]',
  'group-has-[>[data-pressed]:nth-of-type(4)]/toggle-group:translate-x-[300%]',
];
// Attached (spacing 0), the indicator takes the shape of the item it covers: rounded on the
// group's outer edge only, square where it meets a neighbour. Apart, it is a whole rounded item.
const INDICATOR_RADIUS_ATTACHED = [
  'rounded-none',
  'group-has-[>[data-pressed]:first-of-type]/toggle-group:rounded-l-interactive',
  'group-has-[>[data-pressed]:last-of-type]/toggle-group:rounded-r-interactive',
];
// With the indicator, it draws the pressed state (fill + accent border), so the pressed item is
// transparent and stays above the fill layer.
const INDICATOR_ITEM = 'relative aria-pressed:border-transparent aria-pressed:bg-transparent';
// Attached, items keep a full border and overlap by one pixel, so each is exactly one share of the
// width under the indicator; the pressed item's seams hand over to the indicator's accent border,
// never blended with a neighbour's.
const INDICATOR_ITEM_ATTACHED = [
  'not-first-of-type:-ml-px',
  'has-[+[data-pressed]]:border-r-transparent',
  '[[data-pressed]+&]:border-l-transparent',
];
const INDICATOR_BASE =
  'pointer-events-none absolute inset-y-0 left-0 opacity-0 group-has-[>[data-pressed]]/toggle-group:opacity-100 transition-[translate,opacity,border-radius] duration-normal ease-out motion-reduce:transition-none';

type ToggleGroupContextValue = VariantProps<typeof toggleVariants> & {
  spacing?: ToggleGroupSpacing;
  orientation?: 'horizontal' | 'vertical';
  /** The group draws the pressed state with its sliding indicator (`fill`). */
  indicator?: boolean;
};

const ToggleGroupContext = React.createContext<ToggleGroupContextValue>({
  size: 'md',
  variant: 'ghost',
  spacing: 2,
  orientation: 'horizontal',
});

export type ToggleGroupProps = ToggleGroupPrimitive.Props &
  VariantProps<typeof toggleVariants> & {
    spacing?: ToggleGroupSpacing;
    orientation?: 'horizontal' | 'vertical';
    /**
     * Stretch to the container: the items share the width equally, and the pressed state is one
     * indicator that slides from item to item (2 to 4 items, horizontal; motion respects
     * reduced-motion). For a one-of-few choice spanning its panel, e.g. Any / All.
     */
    fill?: boolean;
  };

/**
 * Groups Toggle items with shared variant, size, and layout configuration.
 * Use spacing=0 for an attached ButtonGroup-like layout.
 *
 * @example
 * <ToggleGroup aria-label="View mode">
 *   <ToggleGroupItem value="grid" aria-label="Grid"><GridIcon /></ToggleGroupItem>
 *   <ToggleGroupItem value="list" aria-label="List"><ListIcon /></ToggleGroupItem>
 * </ToggleGroup>
 *
 * @example
 * <ToggleGroup variant="secondary" spacing={0} aria-label="Format">
 *   <ToggleGroupItem value="standard">Standard</ToggleGroupItem>
 *   <ToggleGroupItem value="commander">Commander</ToggleGroupItem>
 * </ToggleGroup>
 */
export function ToggleGroup({
  className,
  variant,
  size,
  touch,
  spacing = 2,
  orientation = 'horizontal',
  fill = false,
  children,
  ...props
}: ToggleGroupProps) {
  const indicatorWidth = fill ? INDICATOR_WIDTH[React.Children.count(children)] : undefined;
  const indicatorRadius = spacing === 0 ? INDICATOR_RADIUS_ATTACHED : 'rounded-interactive';
  return (
    <ToggleGroupPrimitive
      // A group of pressed buttons, not a toolbar: as a filter or an operator, "toolbar" announced
      // command semantics the items do not have (#204). Base UI keeps the arrow-key roving focus.
      role="group"
      data-slot="toggle-group"
      data-variant={variant}
      data-size={size}
      data-spacing={spacing}
      data-orientation={orientation}
      data-fill={fill ? '' : undefined}
      data-indicator={indicatorWidth ? '' : undefined}
      className={cn(
        'group/toggle-group relative flex w-fit flex-row items-center',
        // fill: `isolate` keeps the indicator's border layer stacked inside the group.
        fill && 'isolate w-full',
        GAP_CLASS[spacing],
        'rounded-interactive',
        'data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch',
        className
      )}
      {...props}
    >
      {/* The indicator is two layers sliding together: the fill under the items (their text stays
          above it) and the accent border over them, so it also draws the seam a neighbour's
          border would otherwise cover. */}
      {indicatorWidth ? (
        <span
          aria-hidden="true"
          data-slot="toggle-group-indicator"
          className={cn(
            INDICATOR_BASE,
            'bg-accent-subtle',
            indicatorRadius,
            indicatorWidth,
            INDICATOR_OFFSET
          )}
        />
      ) : null}
      {indicatorWidth ? (
        <span
          aria-hidden="true"
          data-slot="toggle-group-indicator-border"
          className={cn(
            INDICATOR_BASE,
            'z-1 ring-1 ring-inset ring-accent-border',
            indicatorRadius,
            indicatorWidth,
            INDICATOR_OFFSET
          )}
        />
      ) : null}
      <ToggleGroupContext.Provider
        value={{
          variant,
          size,
          touch,
          spacing,
          orientation,
          indicator: indicatorWidth !== undefined,
        }}
      >
        {children}
      </ToggleGroupContext.Provider>
    </ToggleGroupPrimitive>
  );
}

export type ToggleGroupItemProps = TogglePrimitive.Props & VariantProps<typeof toggleVariants>;

/**
 * An individual toggle item inside a ToggleGroup.
 * Inherits variant and size from the parent ToggleGroup context.
 *
 * @example
 * <ToggleGroupItem value="bold" aria-label="Bold">
 *   <BoldIcon />
 * </ToggleGroupItem>
 */
export function ToggleGroupItem({
  className,
  children,
  variant,
  size,
  touch,
  square,
  ...props
}: ToggleGroupItemProps) {
  const context = React.useContext(ToggleGroupContext);
  const resolvedVariant = context.variant ?? variant;
  const resolvedSize = context.size ?? size;
  // The group can set `touch` for all items (group-first, like variant/size); an item may still
  // opt in on its own when the group leaves it unset.
  const resolvedTouch = context.touch ?? touch;

  return (
    <TogglePrimitive
      data-slot="toggle-group-item"
      data-variant={resolvedVariant}
      data-size={resolvedSize}
      data-spacing={context.spacing}
      className={cn(
        'shrink-0 focus:z-10 focus-visible:z-10',
        // fill: equal shares of the width.
        'group-data-[fill]/toggle-group:min-w-0 group-data-[fill]/toggle-group:flex-1 group-data-[fill]/toggle-group:shrink',
        // spacing=0: remove inner radius (attached layout)
        'group-data-[spacing=0]/toggle-group:rounded-none',
        'group-data-[spacing=0]/toggle-group:px-2',
        // restore radius on first/last items (of-type: the fill indicator is a leading span)
        'group-data-[orientation=horizontal]/toggle-group:data-[spacing=0]:first-of-type:rounded-l-interactive',
        'group-data-[orientation=horizontal]/toggle-group:data-[spacing=0]:last-of-type:rounded-r-interactive',
        'group-data-[orientation=vertical]/toggle-group:data-[spacing=0]:first-of-type:rounded-t-interactive',
        'group-data-[orientation=vertical]/toggle-group:data-[spacing=0]:last-of-type:rounded-b-interactive',
        // secondary variant: remove inner borders when attached (the indicator keeps them, below)
        !context.indicator && [
          'group-data-[orientation=horizontal]/toggle-group:data-[spacing=0]:data-[variant=secondary]:border-l-0',
          'group-data-[orientation=horizontal]/toggle-group:data-[spacing=0]:data-[variant=secondary]:first-of-type:border-l',
          'group-data-[orientation=vertical]/toggle-group:data-[spacing=0]:data-[variant=secondary]:border-t-0',
          'group-data-[orientation=vertical]/toggle-group:data-[spacing=0]:data-[variant=secondary]:first-of-type:border-t',
        ],
        toggleVariants({
          variant: resolvedVariant,
          size: resolvedSize,
          touch: resolvedTouch,
          square,
        }),
        // After the variant, so its pressed fill and border give way to the indicator's.
        context.indicator && INDICATOR_ITEM,
        context.indicator && context.spacing === 0 && INDICATOR_ITEM_ATTACHED,
        className
      )}
      {...props}
    >
      {children}
    </TogglePrimitive>
  );
}

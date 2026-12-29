import * as React from 'react';

import { Drawer as DrawerPrimitive } from '@base-ui/react/drawer';

import { cn } from '../../lib/cn';
import { ModalLayerContext } from '../../lib/floating/modal-layer-context';
import {
  NavigationButton,
  type NavigationButtonVariant,
} from '../NavigationButton/NavigationButton';
import { DRAWER_BACKDROP_ANIMATION, DRAWER_PANEL_ANIMATION } from './animations';
import type {
  DrawerBodyProps,
  DrawerCloseProps,
  DrawerContentProps,
  DrawerDescriptionProps,
  DrawerFooterProps,
  DrawerHeaderProps,
  DrawerProps,
  DrawerSide,
  DrawerTitleProps,
  DrawerTriggerProps,
} from './types';

export type {
  DrawerCloseIcon,
  DrawerBodyProps,
  DrawerCloseProps,
  DrawerContentProps,
  DrawerDescriptionProps,
  DrawerFooterProps,
  DrawerHeaderProps,
  DrawerProps,
  DrawerSide,
  DrawerTitleProps,
  DrawerTriggerProps,
} from './types';

// ─── Internal layout maps ──────────────────────────────────────────────────────
//
// Layout constants (not design tokens) — same convention as CONTROL_HEIGHT /
// ICON_SIZE maps in packages/web-ui/src/lib/sizing/.

/** Maps DrawerSide to the swipeDirection expected by Drawer.Root. */
const SIDE_TO_SWIPE = {
  top: 'up',
  right: 'right',
  bottom: 'down',
  left: 'left',
} as const satisfies Record<DrawerSide, DrawerPrimitive.Root.Props['swipeDirection']>;

/**
 * Viewport alignment per edge.
 * The Viewport is `fixed inset-0 flex` — alignment classes push the Popup to the
 * correct edge without any positioning on the Popup itself.
 */
const VIEWPORT_ALIGN: Record<DrawerSide, string> = {
  top: 'items-start justify-stretch',
  right: 'justify-end items-stretch',
  bottom: 'items-end justify-stretch',
  left: 'justify-start items-stretch',
};

/**
 * Popup size and rounded corner per side.
 * max-h/max-w caps prevent the panel from covering the full screen on large viewports.
 */
const POPUP_SIDE: Record<DrawerSide, string> = {
  top: 'w-full max-h-[85dvh] rounded-b-modal',
  right: 'h-full w-full max-w-md rounded-l-modal',
  bottom: 'w-full max-h-[85dvh] rounded-t-modal',
  left: 'h-full w-full max-w-md rounded-r-modal',
};

/**
 * Directional close icon per edge (opt-in via closeIcon="directional").
 * Chevron points toward the exit edge: left → ← (back), right → → (forward).
 * top/bottom fall back to X because NavigationButton has no vertical chevrons.
 * aria-label stays "Close" regardless of the icon.
 */
const DIRECTIONAL_CLOSE: Record<DrawerSide, NavigationButtonVariant> = {
  left: 'back',
  right: 'forward',
  top: 'close',
  bottom: 'close',
};

// ─── Internal context ─────────────────────────────────────────────────────────
//
// `side` is declared once on <Drawer> and shared to <DrawerContent> via context
// so the consumer never has to repeat it. Not exported — internal only.

const DrawerSideContext = React.createContext<DrawerSide>('right');

// ─── Drawer (Root) ────────────────────────────────────────────────────────────

/**
 * Root state container for the drawer. Manages open state, swipe direction,
 * and snap points. `modal=true` by default: focus trap + scroll lock.
 *
 * `side` is the single source of truth for positioning — it drives both the
 * CSS alignment in `DrawerContent` (via internal context) and the `swipeDirection`
 * forwarded to Base UI. Do not pass `swipeDirection` directly.
 *
 * All other Base UI root props pass through: `open`, `onOpenChange`,
 * `onOpenChangeComplete`, `snapPoints`, `snapPoint`, `actionsRef`, `handle`, etc.
 *
 * @example Uncontrolled — trigger-driven
 * <Drawer side="right">
 *   <DrawerTrigger render={<Button />}>Open</DrawerTrigger>
 *   <DrawerContent>
 *     <DrawerTitle>Details</DrawerTitle>
 *   </DrawerContent>
 * </Drawer>
 *
 * @example Controlled — external state + snap points
 * <Drawer side="bottom" open={open} onOpenChange={setOpen} snapPoints={[0.4, 1]}>
 *   <DrawerContent showCloseButton={false}>
 *     <DrawerTitle>Add card</DrawerTitle>
 *     <DrawerFooter>
 *       <DrawerClose render={<Button variant="ghost" />}>Cancel</DrawerClose>
 *     </DrawerFooter>
 *   </DrawerContent>
 * </Drawer>
 */
export function Drawer({ side = 'right', modal = true, children, ...props }: DrawerProps) {
  return (
    <DrawerSideContext.Provider value={side}>
      <DrawerPrimitive.Root modal={modal} swipeDirection={SIDE_TO_SWIPE[side]} {...props}>
        {children}
      </DrawerPrimitive.Root>
    </DrawerSideContext.Provider>
  );
}

// ─── DrawerTrigger ────────────────────────────────────────────────────────────

/**
 * The element that opens the drawer on click. Optional — omit when controlling
 * the drawer from external state. Pass `render={<Button />}` to merge props.
 */
export function DrawerTrigger(props: DrawerTriggerProps) {
  return <DrawerPrimitive.Trigger data-slot="drawer-trigger" {...props} />;
}

// ─── DrawerContent ────────────────────────────────────────────────────────────

/**
 * The drawer panel, backdrop, and viewport — rendered via Portal.
 * Structure: `Portal → Backdrop + Viewport( Popup )`.
 *
 * The Viewport (`fixed inset-0 flex`) is the positioning container; alignment
 * classes push the Popup to the correct edge. The Popup carries size, inner-edge
 * border/radius, and the swipe + snap transform. Reads `side` from the nearest
 * `<Drawer>` via internal context — do not pass `side` here directly.
 *
 * @example With directional close icon
 * <DrawerContent closeIcon="directional">
 *   <DrawerTitle>Card details</DrawerTitle>
 *   <DrawerDescription>Select a print to add to your deck.</DrawerDescription>
 *   <DrawerFooter>
 *     <DrawerClose render={<Button variant="ghost" />}>Cancel</DrawerClose>
 *     <Button>Add to deck</Button>
 *   </DrawerFooter>
 * </DrawerContent>
 */
export function DrawerContent({
  className,
  children,
  showCloseButton = true,
  closeIcon = 'close',
  showHandle = true,
  closeLabel = 'Close',
  ...props
}: DrawerContentProps) {
  const side = React.useContext(DrawerSideContext);
  const navVariant = closeIcon === 'directional' ? DIRECTIONAL_CLOSE[side] : 'close';

  return (
    <DrawerPrimitive.Portal>
      <DrawerPrimitive.Backdrop
        data-slot="drawer-backdrop"
        className={cn('fixed inset-0 z-overlay bg-scrim', DRAWER_BACKDROP_ANIMATION)}
      />
      <DrawerPrimitive.Viewport
        data-slot="drawer-viewport"
        className={cn('fixed inset-0 z-modal flex', VIEWPORT_ALIGN[side])}
      >
        <DrawerPrimitive.Popup
          data-slot="drawer-content"
          className={cn(
            'relative flex flex-col overflow-y-auto outline-none [&>:not([data-slot=drawer-body])]:shrink-0',
            'bg-surface-raised p-6 shadow-overlay',
            POPUP_SIDE[side],
            DRAWER_PANEL_ANIMATION[side],
            className
          )}
          {...props}
        >
          {side === 'bottom' && showHandle ? (
            <DrawerPrimitive.Close
              data-slot="drawer-handle"
              aria-label={closeLabel}
              className="mx-auto -mt-4 mb-2 flex min-h-11 w-20 shrink-0 items-center justify-center rounded-interactive outline-none focus-visible:ring-2 focus-visible:ring-border-focus"
            >
              <span aria-hidden="true" className="h-1 w-10 rounded-badge bg-text-muted/50" />
            </DrawerPrimitive.Close>
          ) : null}
          {side !== 'bottom' && showCloseButton ? (
            <DrawerPrimitive.Close
              data-slot="drawer-close-button"
              render={<NavigationButton variant={navVariant} aria-label={closeLabel} size="sm" />}
              className="absolute right-4 top-4"
            />
          ) : null}
          <ModalLayerContext.Provider value={true}>{children}</ModalLayerContext.Provider>
        </DrawerPrimitive.Popup>
      </DrawerPrimitive.Viewport>
    </DrawerPrimitive.Portal>
  );
}

// ─── DrawerTitle ──────────────────────────────────────────────────────────────

/**
 * The accessible title of the drawer. Required for WCAG — Base UI wires
 * `aria-labelledby` automatically when this component is present.
 */
export function DrawerTitle({ className, ...props }: DrawerTitleProps) {
  return (
    <DrawerPrimitive.Title
      data-slot="drawer-title"
      className={cn('mb-1 text-base font-semibold leading-snug text-text', className)}
      {...props}
    />
  );
}

// ─── DrawerDescription ────────────────────────────────────────────────────────

/**
 * An accessible description of the drawer. Base UI wires `aria-describedby`
 * automatically when this component is present.
 */
export function DrawerDescription({ className, ...props }: DrawerDescriptionProps) {
  return (
    <DrawerPrimitive.Description
      data-slot="drawer-description"
      className={cn('text-sm text-text-muted', className)}
      {...props}
    />
  );
}

// ─── DrawerHeader ─────────────────────────────────────────────────────────────

/**
 * A compact title bar across the top of the drawer: the title and its row of actions (a close
 * button), 8px above and below, a hairline under it. It replaces the panel's own top padding, so
 * the bar sits flush and the scrolling body starts right under it. Under a bottom sheet's grip it
 * keeps no top padding of its own. While a SheetStack sub-page is shown, the sub-page's breadcrumb
 * header takes its place.
 *
 * @example
 * <DrawerHeader>
 *   <DrawerTitle>Filters</DrawerTitle>
 *   <DrawerClose render={<IconButton icon={<X />} aria-label="Close" size="sm" />} />
 * </DrawerHeader>
 */
export function DrawerHeader({ className, ...props }: DrawerHeaderProps) {
  return (
    <div
      data-slot="drawer-header"
      className={cn(
        '-mx-6 -mt-6 flex items-center justify-between gap-3 border-b border-border-subtle px-6 py-2',
        '*:data-[slot=drawer-title]:mb-0',
        '[[data-slot=drawer-handle]~&]:mt-0 [[data-slot=drawer-handle]~&]:pt-0',
        '[[data-slot=drawer-content]:has([data-sheet-stack-page][data-sheet-stack-active])_&]:hidden',
        className
      )}
      {...props}
    />
  );
}

// ─── DrawerClose ──────────────────────────────────────────────────────────────

/**
 * A bare close primitive for use in `DrawerFooter`. Pass `render={<Button />}` to style it.
 * The built-in corner close button is separate (see `showCloseButton` on `DrawerContent`).
 *
 * @example
 * <DrawerFooter>
 *   <DrawerClose render={<Button variant="ghost" />}>Cancel</DrawerClose>
 *   <Button>Confirm</Button>
 * </DrawerFooter>
 */
export function DrawerClose(props: DrawerCloseProps) {
  return <DrawerPrimitive.Close data-slot="drawer-close" {...props} />;
}

/**
 * Scrollable content between the grip or heading and persistent actions.
 * The inline gutter keeps control focus rings inside the scrollable area.
 */
export function DrawerBody({ className, ...props }: DrawerBodyProps) {
  return (
    <div
      data-slot="drawer-body"
      className={cn(
        // `relative`: the body is the containing block of its absolutely positioned descendants
        // (an `sr-only` text, a toggle's indicator), so they scroll with it. Otherwise they
        // resolve against the drawer content and stretch it into a second scrollbar.
        'relative min-h-0 flex-1 overflow-y-auto overscroll-contain -mx-2 px-2 py-1',
        // Between bars, the content keeps a breath from each hairline.
        '[[data-slot=drawer-header]~&]:pt-3 has-[+[data-slot=drawer-footer][data-variant=bar]]:pb-3',
        // A shown SheetStack sub-page fills the body as a column, so only its list scrolls. The body
        // then spans the panel's full width (its padding moves inside it), so the sub-page's
        // breadcrumb header takes the drawer header's place as the same bar — full width, 8px under
        // its content, the hairline under it — and the Back button's focus ring is never cut.
        'has-[[data-sheet-stack-page][data-sheet-stack-active]]:flex has-[[data-sheet-stack-page][data-sheet-stack-active]]:flex-col',
        'has-[[data-sheet-stack-page][data-sheet-stack-active]]:-mx-6! has-[[data-sheet-stack-page][data-sheet-stack-active]]:px-6! has-[[data-sheet-stack-page][data-sheet-stack-active]]:pt-0!',
        '[&_[data-sheet-stack-header]]:-mx-6 [&_[data-sheet-stack-header]]:mb-1 [&_[data-sheet-stack-header]]:border-b [&_[data-sheet-stack-header]]:border-border-subtle [&_[data-sheet-stack-header]]:pr-6 [&_[data-sheet-stack-header]]:pb-2 [&_[data-sheet-stack-header]]:pl-4',
        className
      )}
      {...props}
    />
  );
}

// ─── DrawerFooter ─────────────────────────────────────────────────────────────

/**
 * Action row at the bottom of the drawer. Lays out buttons right-aligned with
 * a gap. Typically contains a `DrawerClose` (cancel) and a primary action.
 * `variant="bar"` makes it a compact full-width bar flush with the panel's bottom (8px above and
 * below, a hairline above, the device's safe area kept), for a panel whose body scrolls.
 *
 * @example
 * <DrawerFooter>
 *   <DrawerClose render={<Button variant="ghost" />}>Cancel</DrawerClose>
 *   <Button>Add to deck</Button>
 * </DrawerFooter>
 */
export function DrawerFooter({ className, variant = 'inline', ...props }: DrawerFooterProps) {
  return (
    <div
      data-slot="drawer-footer"
      data-variant={variant}
      className={cn(
        'flex flex-wrap justify-end gap-2',
        variant === 'bar'
          ? '-mx-6 -mb-6 items-center border-t border-border-subtle px-6 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]'
          : 'mt-6',
        className
      )}
      {...props}
    />
  );
}

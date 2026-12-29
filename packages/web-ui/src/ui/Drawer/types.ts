import type { ComponentProps } from 'react';

import type { Drawer as DrawerPrimitive } from '@base-ui/react/drawer';

/** Which edge the drawer slides from. @default 'right' */
export type DrawerSide = 'top' | 'right' | 'bottom' | 'left';

/** Whether the built-in close button shows a fixed X or a directional chevron. */
export type DrawerCloseIcon = 'close' | 'directional';

/**
 * Root props forwarded to Base UI — `swipeDirection` is derived from `side`
 * and therefore omitted to avoid duplication.
 */
export type DrawerProps = Omit<DrawerPrimitive.Root.Props, 'swipeDirection'> & {
  /**
   * Which edge the drawer slides from.
   * @default 'right'
   */
  side?: DrawerSide;
};

export type DrawerTriggerProps = DrawerPrimitive.Trigger.Props;

export type DrawerContentProps = DrawerPrimitive.Popup.Props & {
  /**
   * Whether to render the built-in close button in the top-right corner.
   * @default true
   */
  showCloseButton?: boolean;
  /** Bottom sheets show a clickable/swipeable grip instead of the corner icon. */
  showHandle?: boolean;
  /** Localised accessible label for the dismissal control. */
  closeLabel?: string;
  /**
   * Icon style for the built-in close button.
   * - `'close'`: always shows an X (same as Dialog).
   * - `'directional'`: chevron pointing toward the exit edge (left=←, right=→).
   *   The accessible name comes from closeLabel.
   * @default 'close'
   */
  closeIcon?: DrawerCloseIcon;
};

export type DrawerTitleProps = DrawerPrimitive.Title.Props;

export type DrawerDescriptionProps = DrawerPrimitive.Description.Props;

export type DrawerCloseProps = DrawerPrimitive.Close.Props;

export type DrawerBodyProps = ComponentProps<'div'>;

export type DrawerHeaderProps = ComponentProps<'div'>;

export type DrawerFooterProps = ComponentProps<'div'> & {
  /**
   * `inline` (default): the actions follow the content, spaced from it. `bar`: a compact,
   * full-width action bar pinned under the scrolling body, a hairline above it — for a panel
   * whose content scrolls (a filter panel).
   */
  variant?: 'inline' | 'bar';
};

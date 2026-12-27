/**
 * The keyboard/pointer highlight cue shared by every option and menu item in a floating list
 * (Select, SearchableSelect, SearchableMultiSelect, DropdownMenu, ContextMenu).
 *
 * The highlight is often the only focus indicator (a combobox keeps DOM focus in its input and
 * points at the option with aria-activedescendant), so it must reach 3:1 against the popup surface
 * (WCAG 1.4.11 / 2.4.7). The highlight backgrounds (`surface-hover`, `accent-subtle`) stay around
 * 1.1–1.3:1, so the cue is a short `border-focus` bar on the item's leading edge: the focus token,
 * readable in both themes. It is a pseudo-element, invisible to assistive technology, and needs
 * the item to be `relative`.
 */
export const OPTION_HIGHLIGHT = [
  'before:pointer-events-none before:absolute before:inset-y-1.5 before:left-0.5 before:w-0.5 before:rounded-full',
  'data-[highlighted]:before:bg-border-focus',
] as const;

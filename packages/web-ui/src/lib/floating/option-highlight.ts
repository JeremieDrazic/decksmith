/**
 * The keyboard/pointer highlight cue shared by every option and menu item in a floating list
 * (Select, SearchableSelect, SearchableMultiSelect, DropdownMenu, ContextMenu): "foil catch".
 *
 * The highlight is often the only focus indicator (a combobox keeps DOM focus in its input and
 * points at the option with aria-activedescendant), so it must reach 3:1 against the popup surface
 * (WCAG 1.4.11 / 2.4.7). The highlight backgrounds (`surface-hover`, `accent-subtle`) stay around
 * 1.1–1.3:1, so the cue is a 1px inset ring in `border-focus` around the item's whole shape — the
 * focus token, readable in both themes, and symmetric (no side bar).
 *
 * The moment: as an item takes the highlight, one narrow diagonal glint sweeps across it, like light
 * catching a foil card (`animate-foil-sheen`, accent at low alpha). It answers the user's move
 * (pointer or arrow key), never loops, and is off under reduced motion. The sheen is a
 * pseudo-element, invisible to assistive technology, painted under the label (`isolate` +
 * `-z-10`: over the item's background, never over its text, so the label keeps its contrast); it
 * needs the item to be `relative`, and the item clips it to its rounded shape.
 */
export const OPTION_HIGHLIGHT = [
  'isolate overflow-hidden transition-[background-color,color,box-shadow] duration-fast ease-out',
  'data-[highlighted]:ring-1 data-[highlighted]:ring-inset data-[highlighted]:ring-border-focus',
  'before:pointer-events-none before:absolute before:-z-10 before:inset-y-0 before:left-0 before:w-2/5 before:opacity-0',
  'before:bg-linear-to-r before:from-transparent before:via-accent/35 before:to-transparent',
  'motion-safe:data-[highlighted]:before:animate-foil-sheen',
] as const;

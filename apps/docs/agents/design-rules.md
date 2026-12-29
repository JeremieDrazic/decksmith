# Design rules

- Semantic tokens only, from `packages/tokens`: never a hex value in a component, never a token
  duplicated in an app.
- Theme switches through the `.dark` class on `<html>`, never Tailwind's `dark:` variant in JSX.
- MTG colour tokens (`mtg-red`, `mtg-blue`…) are not semantic tokens: `mtg-red` is not `error`.
- Mana symbols are inline SVG paths with `mtg-*` pip backgrounds, never a bare coloured circle.
- **One vocabulary for pills** (decided 2026-12-29, #229), in code, docs and conversation:
  - a **tag** is a label the user puts on a card or deck (`CardTag`), shown by `Tag` (20/24px);
  - a **chip** is an interactive pill, always named by its role — a **value chip** is one chosen
    value inside a field (`Chip`, sized by the field: 24/28/32px), a **filter chip** is one active
    filter above the results (`Criterion: Value`, 32/36/44px), a **suggestion** is a value offered
    under a field and added in one click (`SuggestionChips`);
  - a **label** is only a field's text (`FieldLabel`), never a pill. Each role has its component; a
    call site never restyles one into another (a `Tag` with a `className` is not a value chip).
    Storybook **Patterns / Tags and chips** shows the four.
- Control height comes from one `size` and the shared scale (`CONTROL_HEIGHT` / `CONTROL_MIN_HEIGHT`
  in `lib/sizing`), never an invented value. The scale is 24/32/36/44 = `xs`/`sm`/`md`/`lg`; never
  land a control on an off-scale height (no `38px`). One size is one height: a chip-bearing control
  that grows with its content floors its min-height at `CONTROL_MIN_HEIGHT[size]` **and** keeps
  content + padding + border under that floor (it is border-box), so it matches a plain control of
  the same size instead of drifting taller. A panel passes **one** `size` to all its controls —
  never a mix of `sm`/`lg` inlined per control. **Keep the triggers at their DS-mapped size; adapt
  the chips to it, not the reverse.** A chip-bearing control does not inflate to seat a chip — its
  chip, remove button and inner input shrink per `size` (a per-size scale map) so a single row sits
  at the control's height. The remove target is **24px at every size** (WCAG 2.5.8 AA: in a multiple
  choice the chip sits over the trigger, so the spacing exception cannot apply; decided 2026-12-29,
  #213). The primitives own this contract — `InputGroup growable` for the field, `Chip` for the
  value (the `FIELD_CHIP` scale) — never an app. Change a component's height at the DS level (the
  component, `lib/sizing`, a shared helper), never as a local patch on one screen.
- **A call site never restyles a design-system primitive.** A `ToggleGroupItem`, `Toggle`,
  `FieldLabel` or `FieldLegend` takes its size, border, spacing and type from its own props and
  variants (`size`, `variant`, `touch`, the group's `spacing` / `fill`), never from a `className`
  patch where it is used. A look the screen needs and the DS lacks becomes a variant of the
  primitive. `pnpm ds:ratchet` (in `pnpm verify`) enforces it in `apps/web`; its few older
  exceptions may only shrink, and a new one needs Jérémie's approval.
- **One `size` is one text size too.** A control's text size (and the size of inline icons without
  an explicit `size-*`) comes from the shared `CONTROL_TEXT` in `lib/sizing` — directly, or through
  `FIELD_CONTROL.sizes`, which composes it. Never hardcode a `text-xs`/`text-sm` literal on a
  trigger, input or chip: that is how `SearchableMultiSelect` drifted one size larger than every
  other control in the filter panel (its own `text-sm` vs `FIELD_CONTROL`'s `text-xs` at `sm`).
  `sm → text-xs`, `md`/`lg → text-sm`; change the mapping in `CONTROL_TEXT`, never per component.
- **Floating panels are one visual family.** A floating popup surface (the `Popup`/content of a
  `Select`, `SearchableSelect`, `SearchableMultiSelect`, `DropdownMenu`, `ContextMenu`, `Popover`…)
  uses `rounded-surface` + `bg-surface-raised` + `shadow-popover`, never `rounded-interactive` (that
  radius is for the interactive **items** inside it, not the container). The two `Searchable*` had
  drifted to `rounded-interactive` on the container and read a size tighter than every other
  floating panel; keep the container on `rounded-surface` so a selector list matches a menu and a
  popover. Tooltips are the deliberate exception (their own smaller inset surface).
- **Where a selector's search lives** follows one question: is the typed text the value itself, or
  only a way to find a value in a closed list? **Entry** (free text, creatable values, autocomplete:
  the main search, Oracle text, card type) → an editable field; the search is in the trigger. **A
  closed long list** (more than ~10 options: edition, format, keyword) → a button-like trigger
  showing the value, and the search at the top of the popup (`SearchableSelect`,
  `SearchableMultiSelect`); abandoning a search keeps the committed value, and a multi-choice popup
  stays open while picking and shows the selection as removable chips in its trigger (two, then a
  "+N", on one row) as well as in the active-filters area. A selected option shows a trailing check,
  never a checkbox; its icon stays leading. A control acting on the whole choice (an any/all
  operator: a compact `ToggleGroup` with `fill`) sits **in the field's label row**, at its end, the
  same place on desktop and in the phone sheet, so the field reads like a sentence; never in the
  popup or the sub-page, which keep only the search and the list. It is always shown and usable,
  with no hint (it acts from the second value). Suggested values (the evergreen keywords, the common
  card types) are one-click chips under the field (`SuggestionChips`), never a group inside the
  list; a picked one leaves the row. **A closed short list** (~10 or fewer: rarity, finish, mana
  operator) → a plain `Select` on desktop, inline toggles on mobile; no search. **A filter takes
  several values wherever a user may want several** (rarity, finish, format, edition, card type,
  keyword): the values of one field combine with OR, nothing chosen means every value, so there is
  no "All" item; an any/all operator exists only where one card can hold several values at once
  (keyword, card type). On mobile, a long list's "popup" is a sheet sub-page rendering the same
  component `inline` (search on top, list below, Back) — opened from a labelled field
  (`SheetStackRow`) that shows the selection, as removable chips for a multiple choice, never a bare
  row with a count — never a popover, and a desktop popup never swaps its own content for a
  sub-page. Typing a printable key on a focused trigger opens the popup with that key searched,
  never committing on its own.
- Before building UI, read [DESIGN.md](../design/DESIGN.md) and flag conflicts with current tokens.
  Follow [ADR-0015](../adr/0015-design-system-architecture.md) for screen review and
  [ADR-0019](../adr/0019-web-ui-component-architecture.md#component-lifecycle) for component
  changes. Check Storybook **Patterns** and use the [review template](../design/component-reuse.md).
- Look at what you built, in a browser or in Storybook, before saying it is done.

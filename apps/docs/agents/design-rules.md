# Design rules

- Semantic tokens only, from `packages/tokens`: never a hex value in a component, never a token
  duplicated in an app.
- Theme switches through the `.dark` class on `<html>`, never Tailwind's `dark:` variant in JSX.
- MTG colour tokens (`mtg-red`, `mtg-blue`…) are not semantic tokens: `mtg-red` is not `error`.
- Mana symbols are inline SVG paths with `mtg-*` pip backgrounds, never a bare coloured circle.
- Control height comes from one `size` and the shared scale (`CONTROL_HEIGHT` / `CONTROL_MIN_HEIGHT`
  in `lib/sizing`), never an invented value. The scale is 24/32/36/44 = `xs`/`sm`/`md`/`lg`; never
  land a control on an off-scale height (no `38px`). One size is one height: a chip-bearing control
  that grows with its content floors its min-height at `CONTROL_MIN_HEIGHT[size]` **and** keeps
  content + padding + border under that floor (it is border-box), so it matches a plain control of
  the same size instead of drifting taller. A panel passes **one** `size` to all its controls —
  never a mix of `sm`/`lg` inlined per control. A chip-bearing control floors at `md` (36): a 24px
  remove target (WCAG 2.5.8) does not fit `sm` (32). Change a component's height at the DS level
  (the component, `lib/sizing`, a shared helper), never as a local patch on one screen.
- Before building UI, read [DESIGN.md](../design/DESIGN.md) and flag conflicts with current tokens.
  Follow [ADR-0015](../adr/0015-design-system-architecture.md) for screen review and
  [ADR-0019](../adr/0019-web-ui-component-architecture.md#component-lifecycle) for component
  changes. Check Storybook **Patterns** and use the [review template](../design/component-reuse.md).
- Look at what you built, in a browser or in Storybook, before saying it is done.

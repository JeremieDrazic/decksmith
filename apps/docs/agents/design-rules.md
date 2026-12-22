# Design rules

- Semantic tokens only, from `packages/tokens`: never a hex value in a component, never a token
  duplicated in an app.
- Theme switches through the `.dark` class on `<html>`, never Tailwind's `dark:` variant in JSX.
- MTG colour tokens (`mtg-red`, `mtg-blue`…) are not semantic tokens: `mtg-red` is not `error`.
- Mana symbols are inline SVG paths with `mtg-*` pip backgrounds, never a bare coloured circle.
- Before building UI, read [DESIGN.md](../design/DESIGN.md) and flag conflicts with current tokens.
  Follow [ADR-0015](../adr/0015-design-system-architecture.md) for screen review and
  [ADR-0019](../adr/0019-web-ui-component-architecture.md#component-lifecycle) for component
  changes. Check Storybook **Patterns** and use the [review template](../design/component-reuse.md).
- Look at what you built, in a browser or in Storybook, before saying it is done.

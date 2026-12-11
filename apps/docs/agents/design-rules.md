# Design rules

- Semantic tokens only, from `packages/tokens`: never a hex value in a component, never a token
  duplicated in an app.
- Theme switches through the `.dark` class on `<html>`, never Tailwind's `dark:` variant in JSX.
- MTG colour tokens (`mtg-red`, `mtg-blue`…) are not semantic tokens: `mtg-red` is not `error`.
- Mana symbols are inline SVG paths with `mtg-*` pip backgrounds, never a bare coloured circle.
- Before building UI, read [DESIGN.md](../design/DESIGN.md) and flag conflicts with current tokens.
- Look at what you built, in a browser or in Storybook, before saying it is done.

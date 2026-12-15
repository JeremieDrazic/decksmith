# Component review for a screen

Use [ADR-0015](../adr/0015-design-system-architecture.md) for the screen workflow and
[ADR-0019](../adr/0019-web-ui-component-architecture.md#component-lifecycle) for the five decisions,
the rule of three and the v1 and stable criteria. See the
[card browser review](./card-browser-exploration.md#component-review) for a filled example.

## Find a starting point

In Storybook open **Patterns → Start here**. The MDX files in `apps/storybook/stories/patterns/` are
readable without the dev server. Inspect the referenced stories and public exports in
`packages/web-ui/src/index.ts` before proposing a new API.

## Copy into the screen note

- User task and corresponding spec
- Storybook screen and closest pattern
- Current behavior, accepted direction and outstanding visual decisions

| Need        | Observed uses and story                                | Shared behavior and differences                  | Decision and owner             | Next step                                 |
| ----------- | ------------------------------------------------------ | ------------------------------------------------ | ------------------------------ | ----------------------------------------- |
| Action menu | Account and card options, Components/UI/ResponsiveMenu | Same focus and dismissal, different destinations | Reuse ResponsiveMenu in web-ui | Keep navigation and actions in the caller |

For each row, link the actual examples. For a retirement, list the replacement and remaining
callers. For a proposal, identify what the next screen needs to confirm.

## Review with the screen open

- Inspect the narrow layout, intermediate widths with the rail open, and desktop in both themes.
- Try long labels, keyboard focus, touch targets, overlays, reduced motion and return navigation.
- Review ready, loading, empty and error states. Preserve layout and query context where relevant.
- Record the visual decision and follow the [testing rules](../agents/testing.md). Update shared
  [design decisions](./decisions.md) when a choice applies beyond this screen.

## Add a reusable example

Create an MDX page under **Patterns** for a recurring task. State when to use it, which controls to
compose, what the screen owns and how it adapts. Embed a working component story with `Canvas` and
link to a screen example. Flag known limitations and link the owning ADR for policy.

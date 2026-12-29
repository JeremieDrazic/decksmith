# Coding rules

| Rule                        | Detail                                                                                |
| --------------------------- | ------------------------------------------------------------------------------------- |
| Base UI, not Radix          | `@base-ui/react` ([ADR-0018](../adr/0018-frontend-library-stack.md))                  |
| No `var(--…)` in components | Tailwind classes only. One exception, see [below](#base-ui-positioner-variables)      |
| Conditional rendering       | `x ? <El /> : null`, never `x && <El />`                                              |
| One export per file         | No `shared.ts`, no barrel of utils                                                    |
| Type-only file              | `<concept>.types.ts`, never `types.ts`                                                |
| Single-use constants        | Colocated with their only user                                                        |
| Generated files             | Never edit `routeTree.gen.ts` or `*.gen.ts`: regenerate them                          |
| Comments                    | Only when the why is not obvious                                                      |
| No magic values             | Meaningful literals become named constants at their source of truth (`Schema.enum.x`) |
| JSDoc                       | On exported functions: description, plus `@param` / `@returns` when not obvious       |

Any rule here that a linter can check should move to `.oxlintrc.json` and leave this page. This page
keeps what no tool can see. `type`, not `interface` left this table in #143 §3 — it is now
`@typescript-eslint/consistent-type-definitions`. Conditional rendering and `var(--…)` stay: oxlint
has no rule for either (there is no `jsx-no-leaked-render`, and no rule can read a className
string).

## Base UI positioner variables

The `var(--…)` rule keeps components on the design tokens. Base UI's positioner sets a few CSS
variables at runtime that no token can replace, because they measure the page: `--available-height`,
`--available-width`, `--anchor-width` and `--transform-origin`. They are allowed, as arbitrary
Tailwind values (`max-h-[var(--available-height)]`), **only in the floating components of
`packages/web-ui`** (popups, menus, popovers). Never in an app, and never for anything a token
covers. A named constant would not help: it would hold the same string somewhere else and hide the
use instead of removing it. Decided 2026-12-29.

## Effects

A React effect is the last tool, not the first. Before you reach for `useEffect`, walk down this
ladder and stop at the first rung that works:

1. **HTML / CSS.** A hover, a focus ring, an open/close animation, a sticky header — the platform
   does these with no JavaScript (media and container queries, `:has()`, transitions). The incident
   behind this rule (#143): an effect was reached for to do what a few lines of CSS already did —
   plausible code, green checks, the wrong tool.
2. **A value derived during render.** If something can be computed from props or state, compute it
   in the render body (or `useMemo`). Do not mirror a prop into state and sync it with an effect.
3. **An event handler.** Something should happen _because the user did something_? Do it in the
   handler, where the cause is. Not in an effect watching the resulting state change.
4. **An effect — last, and only to synchronise with something outside React**: the DOM, a cookie,
   `localStorage`, a subscription, a timer. There is no render-time or event-time source for "the
   measured viewport changed" or "the theme class flipped", so those are genuine effects.

When an effect is genuine, it **lives in a named `use-*` hook** — never inline in a component. The
name says what it syncs; the hook gets a colocated test; and `pnpm effects:ratchet` enforces both
(every effect in a `use-*` file, the total frozen at a budget). A PR that adds an effect raises that
budget and says, in its **Learned** section, which rungs above it did not work and why.

## State ownership & prop drilling

Put each piece of state in the home its _nature_ dictates
([ADR-0018](../adr/0018-frontend-library-stack.md) § State Management), not the one that is closest
to hand:

- **Server data** → TanStack Query.
- **URL / shareable state** (filters, sort, current page, active tab) → the router's search params.
  It is the single source of truth — shareable, back-button-friendly, server-rendered. Never mirror
  it into a `useState`, a context or Zustand; the route reads `search` and writes with `navigate`,
  and components derive from it.
- **Shared UI state between _unrelated_ components** (sidebar, mobile nav) → Zustand.
- **Scoped feature state** (deck builder) → `useReducer` + a context scoped to that route.
- **Local** (hover, open/close, a draft input) → `useState`.

When passing a feature's data down its own subtree, the smell to avoid is **signature bloat** — the
same handful of components each growing `foo, onFooChange, bar, onBarChange, …` as the feature gains
fields. The fix is **one grouped value object + callbacks**, drilled as a single prop, _not_ a
context. Keep the leaf components presentational (props in, callbacks out) so they stay
Storybook-testable without a provider. A cohesive object drilled ≤ 4 levels is fine and preferred to
a context. Reach for a React context only for cross-cutting, rarely-changing, widely-read values
(theme, auth, locale) or a scoped feature reducer; when you do, split value / dispatch or memoize so
a change does not re-render every consumer. No new client-state library beyond ADR-0018's Zustand
without an ADR.

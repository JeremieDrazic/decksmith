# Coding rules

| Rule                        | Detail                                                                                |
| --------------------------- | ------------------------------------------------------------------------------------- |
| Base UI, not Radix          | `@base-ui/react` ([ADR-0018](../adr/0018-frontend-library-stack.md))                  |
| No `var(--…)` in components | Tailwind classes only                                                                 |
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

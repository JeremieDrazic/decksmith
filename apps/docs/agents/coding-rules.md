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

## Re-renders

**A change re-renders the components that show it, and nothing else.** The incident behind this rule
(2026-12-31, `/cards`): picking one edition rendered the whole page twice, about 1,300 component
renders for one chip. The app shell, the twenty result tiles and the nine other filters were all
rendered again, and the edition picker rebuilt its 1,000 options each time. Nothing was exotic: four
ordinary habits stacked up. Rules 1 to 4 answer one each; rule 5 is how to see them.

1. **Subscribe to what you read, not to the whole.** A loader or a guard returns a new object on
   every navigation, and a search-param change is a navigation. The router runs with
   `defaultStructuralSharing: true`, so `useLoaderData`, `useRouteContext` and `useSearch` hand back
   the previous value when the content is the same: never turn it off. When a component needs one
   field, `select` it. A value derived from the URL is selected the same way
   (`useSearch({ select: searchToFilters })`): it keeps its identity until its own content changes,
   where a `useMemo` keyed on the whole search would rebuild it on every page or sort change.
2. **Build a list once per input, never per render.** Options, rows, anything mapped from server
   data is built once per change of that data, or is a module constant when it is static. A new
   array on each render makes the list re-process every item. In a compiled component the compiler
   does it ([ADR-0037](../adr/0037-react-compiler.md)), with one exception that takes a `useMemo` by
   hand: a list that is then handed to a function (`withSelectedOptions(listed, value)`). The
   compiler cannot know the function leaves the list alone, so it caches the two as one value and
   rebuilds the list whenever the other input changes. A default such as `data = []` is also a new
   array on each render: use a module-level empty constant.
3. **The owner of a state gives stable handlers, and a child sends back only what it changes.** A
   handler derives the next state from the previous one inside the updater
   (`navigate({ search: (prev) => … })`, `setState((prev) => …)`), so it depends on nothing that
   changes. In a component, the compiler then keeps its identity: no `useCallback`. A hook that
   returns handlers wraps them in `useCallback` by hand: it is the hook's contract, and the compiler
   takes a hook only when it finds a hook call in it, which `cardsRoute.useNavigate()` is not for it
   (it counts `useX()` and `Pascal.useX()`). A child that edits one field of a grouped state sends
   that field as a patch (`onFiltersChange({ sets: next })`), never the whole state rebuilt from the
   copy it was given (`{ ...filters, sets: next }`): a child that skipped a render would write stale
   fields back. A derived object passed down (a filter state built from the URL) is selected from
   its source (rule 1), and its empty values are module constants.
4. **Small components with narrow props, and `memo` by hand only where a measure asks for it.** The
   compiler gives every compiled component what `memo` gave, so a `memo` written on each component
   says nothing: write none by default. What lets the compiler skip is the shape of the code: a
   route component that owns the URL and the query state renders on every change of either, so each
   section under it (search bar, sort, results, pagination) is its own component with only the props
   it shows. One case takes a `memo` by hand: an element written inside a conditional
   (`isPending ? <Skeleton /> : isError ? <ErrorState /> : <Results />`) is cached with the whole
   conditional, and rebuilt when any input of any branch changes. A `memo`, a `useMemo` or a
   `useCallback` kept by hand has a comment that says which of these cases it is, and the render
   budget (rule 5) is what shows that it is still needed.
5. **Measure before saying it is done.** For a screen with an interaction (a filter, a picker, a
   form), record that interaction in the React DevTools Profiler and read what rendered. A PR that
   adds or changes such a screen gives the number in its **Learned** section, before and after when
   it changes one. "It feels fast" is not a measure, and the development build is four to five times
   slower than production: a waste nobody sees in production is the one felt all day in dev. A
   screen whose renders were brought down keeps them with a **render budget** in its journey: the
   counts become ceilings and CI fails above them (`apps/e2e/README.md` § Render budgets). Nothing
   else does: a render regression breaks no test and no type.

Never hide a slow render behind optimistic UI, a transition or a deferred value. Those are for
waiting on the network. A render that is slow because too much renders is fixed by rendering less.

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
context. The object goes down whole; a change comes back up as a patch of the fields it touches (see
[Re-renders](#re-renders), rule 3). Keep the leaf components presentational (props in, callbacks
out) so they stay Storybook-testable without a provider. A cohesive object drilled ≤ 4 levels is
fine and preferred to a context. Reach for a React context only for cross-cutting, rarely-changing,
widely-read values (theme, auth, locale) or a scoped feature reducer; when you do, split value /
dispatch or memoize so a change does not re-render every consumer. No new client-state library
beyond ADR-0018's Zustand without an ADR.

## Connected components

Props down is the default, and it stays the default. It stops being right in one case: a value that
changes often crosses a **shell** that does not show it. A search bar, a drawer or a layout that
only passes the filters on still renders on every filter change, to reach the one component that
displays them. Then the component that shows the value subscribes to its source itself, below the
shell (decided 2027-01-01, on `/cards`).

1. **The presentational component does not change.** Props in, callbacks out, stories without a
   provider. It is still where the markup, the rules and the states live.
2. **The connected component is a thin wrapper next to it**, in the feature's `connected/` folder,
   named `Connected<Name>`. It reads its slice of the source (`cardsRoute.useSearch({ select })`, a
   query hook), takes its handlers from the feature's shared hook (`useCardFilterActions`), and
   renders the presentational component. No markup, no rule, no state of its own.
3. **The shell takes it as a slot**: a `ReactNode` prop (`chips={<ConnectedActiveFilterChips />}`),
   filled by the route. The shell no longer receives the value, so it no longer renders for it.
4. **It has stories**, on the feature's route decorator (`withCardsRoute`): a router in memory with
   the app's own search validation, and a stub API client. A `play` asserts what a click wrote to
   the URL, by pointer and by keyboard.
5. **A `packages/web-ui` brick never reads a source.** No router, no query, no store in the design
   system. When a brick must follow a source, a wrapper in the app subscribes it.
6. **Only where a profile shows it.** Connect a component when a shell renders for a value it only
   passes on. A leaf that gets its props from a parent that renders anyway gains nothing.

## Building a screen

The three sections above (Re-renders, State ownership, Connected components) were each written after
a measure on `/cards`. Read together they are a way to build a screen, in this order. A screen built
this way needs no re-render work afterwards; the numbers and the traps behind each step are in
[frontend.md](../context/pitfalls/frontend.md) § Re-renders.

1. **List the parts, and for each part the values it shows.** That list is its props. A value a part
   does not show does not go through it.
2. **Give each value its home** (State ownership), and read it where it is shown, as the smallest
   slice that does the job: `useSearch({ select })`, one field of a query result.
3. **The route component owns the layout and the page's query, nothing else.** It renders on every
   change, twice when the query keeps its previous data. What it renders directly is the cost of
   every change: sections, each its own component, each with only the props it shows.
4. **A shell takes slots.** A bar, a drawer, a layout that only arranges things takes `ReactNode`
   slots, filled by the route with the connected parts. No value travels through it.
5. **Writes come from one hook per feature** (`useCardFilterActions`): each handler derives the next
   state from the previous one in the updater, and a control sends back only the field it changed.
6. **A value shown inside something that mounts on demand is read by something that stays mounted.**
   `keepPreviousData` is kept per observer: a count read only by the content of a drawer shows
   nothing when the drawer opens during a load. A small provider above the drawer reads it, and the
   parts inside take it from there (`ResultCountProvider`).
7. **No `memo`, `useMemo` or `useCallback` by default.** The compiler writes them. The cases where
   one is still written by hand are in Re-renders, rules 2 to 4.
8. **Measure, then freeze.** Count the renders of the screen's main interactions (rule 5), and put
   the counts in a render budget in its journey.
9. **Stop at the work that was asked for.** What is left should be the components that show the
   change and the libraries' own. A render that costs less than the code that would remove it stays,
   and is written down with its cost.

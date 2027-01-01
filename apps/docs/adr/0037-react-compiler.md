# ADR-0037: React Compiler — Memoisation at Build Time

**Last Updated:** 2027-01-01  
**Status:** Active  
**Context:** Decksmith

---

## Context

On 2026-12-31 one filter pick on `/cards` rendered about 1,300 components. Four pull requests fixed
the causes by hand (#334, #336, #337, #339): a filter sends back a patch, each section of the page
is a `memo` boundary, the rows of a long list are memoised. An edition pick went from 381 component
re-renders to 196.

A full reading of those 196 showed that about 120 were still not needed. They shared one cause that
hand memoisation does not reach: **a component that renders rebuilds all of its JSX, and every child
that is not a `memo` renders again**, whatever its props. The drawer's shell renders because the
result count changed, so its header, its close button and its ten criterion wrappers render too.
Fixing that by hand means a `memo` on every component and a `useMemo` on every piece of JSX, which
`coding-rules.md` § Re-renders forbids for a good reason: it hides which boundaries matter and it is
easy to get wrong.

The React Compiler (stable 1.0) does exactly that work at build time. It rewrites each component and
hook so that a piece of JSX, a derived value or a callback is rebuilt only when the values it reads
have changed.

It was rejected earlier the same day (decisions log, "Browse filters come back up as a patch") as a
replacement for the patch contract: it cannot fix a handler that closes over the whole state. That
is still true. It is adopted here as a complement to those rules, not instead of them.

## Current Decision

The client bundles of `apps/web` and of Storybook are compiled with the React Compiler.

- **How:** `@rolldown/plugin-babel` runs one Babel pass with `reactCompilerPreset()` from
  `@vitejs/plugin-react`, after the React plugin. The preset compiles the client environment only
  and skips `node_modules`. `packages/web-ui` is consumed from source, so it is compiled with the
  app.
- **Babel stays on version 7.** Under Babel 8 the compiler 1.0 fails on every component that gives a
  prop a default value (`{ size = 'md' }`) and leaves it as written, without an error.
- **A guard:** `pnpm compiler:ratchet` (in `pnpm verify`) runs the compiler over the same sources
  and fails when it skips a component or hook that is not in a short list of known skips. That list
  may only shrink.
- **The design rules stay.** Who owns a state, who subscribes to what, and the patch contract are
  not things a compiler can decide (see "What it does not do").

Three build dependencies are added, in the pnpm catalog: `babel-plugin-react-compiler`,
`@rolldown/plugin-babel` and `@babel/core` (with `@types/babel__core`). Nothing is added at runtime:
the compiled code calls `react/compiler-runtime`, which is part of React 19.

## Rationale

**Measured, same scenario, development build, component re-renders:**

| Action                       | By hand only | With the compiler |
| ---------------------------- | ------------ | ----------------- |
| Pick an edition              | 196          | 120               |
| Pick a second edition        | 228          | 141               |
| Pick a keyword suggestion    | 272          | 157               |
| Toggle a colour from the bar | 230          | 162               |
| Toggle a colour in the panel | 183          | 132               |
| Go to the next page          | 38           | 30                |

- **Maintainability:** the long tail of memoisation is no longer written or reviewed by hand. A new
  component is memoised from its first commit.
- **Clarity over cleverness:** the code keeps saying what it does. The `memo`, `useMemo` and
  `useCallback` that remain are the ones that carry a decision (a section boundary, a row of a long
  list).
- **Deterministic behaviour:** the compiler only changes when a value is rebuilt, never what it is.
  It skips any function it cannot prove safe, and the ratchet shows each skip.

### What it does not do

These three limits were measured in the trial. They are why the design rules stay.

1. **It spares the neighbours, not the path.** When a value travels through a component to reach the
   one that shows it, every component on the way still renders. Only the component that shows a
   value subscribing to it directly removes the path.
2. **Its precision follows the shape of the code.** Two unrelated parts written in one large JSX
   expression are rebuilt together. Small components with narrow props are what let it skip.
3. **It does not compile what breaks the Rules of React**, and some libraries are not compatible
   (TanStack Virtual). Those components are left as written.

Three more were measured on 2027-01-01, when the hand-written memoisation of `/cards` was removed.
Each leaves one `memo`, `useMemo` or `useCallback` in the code, with a comment:

4. **An element inside a conditional is cached with the whole conditional**, keyed on every input of
   every branch. A component written in one branch keeps a `memo`.
5. **A value is cached together with the call it is handed to**: the compiler cannot know the
   function leaves it alone. A list built, then passed to a helper with a second input, keeps its
   own `useMemo`.
6. **A hook is compiled only if the compiler finds a hook call in it**, and a method on an object in
   camelCase (`cardsRoute.useNavigate()`) is not one for it. A hook that returns handlers keeps
   `useCallback`. The ratchet does not see this case (#360).

### Alternatives considered

- **Hand memoisation only.** Reaching the same numbers needs a `memo` on about every component.
  Rejected: more code, more review, and the result drifts with each new component.
- **The Rust port** (`react({ compiler: true })` with `oxc-transform-react`): one dependency and no
  Babel pass. Rejected for now: `@vitejs/plugin-react` documents it as experimental. To revisit when
  it is stable; the switch is one line in two Vite configs.
- **Babel 8.** Rejected: see above. To revisit with the next compiler release.

## Trade-offs

**Benefits:**

- A quarter to a third fewer re-renders on every interaction measured, with no change to the code.
- New components are memoised without anyone thinking about it.

**Costs:**

- The production build of `apps/web` takes 3.3 to 4 s instead of 2.2 s.
- The JavaScript grows by 29 KB gzipped (397 KB to 425 KB, +7 %): each compiled component carries
  its cache checks.
- The server render is not compiled (the preset is client-only): the server and the browser run two
  forms of the same component, which produce the same output.
- The unit tests (Vitest, jsdom) run the code as written. The Storybook tests and the journey tests
  run the compiled code.
- Compiled components are harder to read in the browser's debugger; source maps cover it.

**Risks:**

- **A silent skip.** The compiler leaves what it cannot compile, and nothing fails. The ratchet is
  the answer: it failed on 109 of 286 functions with Babel 8, where the build was green.
- **Code that breaks the Rules of React** (a value mutated after render, a ref read during render)
  can behave differently once memoised. The compiler refuses what it detects; the directive
  `'use no memo'` at the top of a function opts it out, and such a function goes in the ratchet's
  list with its reason.
- **Young tooling.** `@rolldown/plugin-babel` is at 0.x, and the pair it forms with
  `@vitejs/plugin-react` is checked by its peer range. An update of either is verified with the
  ratchet and a render count.

## Evolution History

### 2026-12-31: Initial decision

- Trial on a local branch, measured against `main` on the `/cards` interactions, then approved by
  Jérémie.
- Babel route, Babel 7, client bundles of `apps/web` and Storybook, `pnpm compiler:ratchet` in
  `pnpm verify`.
- Five known skips at adoption: the virtualised option list (TanStack Virtual), `TiltMark`, and
  three hooks that predate the compiler.
- The existing `memo`, `useMemo` and `useCallback` are left in place. `coding-rules.md` § Re-renders
  is revised in a follow-up pull request; until then it holds as written (done on 2027-01-01, see
  below).

### 2027-01-01: the hand-written memoisation is removed where the compiler does it

- On `/cards`, 16 `memo` wrappers, six `useCallback` and two `useMemo` are removed, with the same
  render counts before and after on ten interactions (#359).
- Three more limits are measured (4 to 6 above). What stays by hand: the `memo` of `CardResults` and
  `CardsPagination`, the `useMemo` of the two long pickers, the `useCallback` of
  `useCardFilterActions`.
- `coding-rules.md` § Re-renders, rules 2 to 4, now say: none by default, and when one is written by
  hand.
- A render budget in the journeys (#358) is what shows that a removal is safe, and that the compiler
  is still doing its part.
- `packages/web-ui` keeps its existing memoisation: no budget covers its components one by one.

## References

- [React Compiler](https://react.dev/learn/react-compiler)
- [`@vitejs/plugin-react` — React Compiler](https://github.com/vitejs/vite-plugin-react/tree/main/packages/plugin-react#react-compiler)
- [coding-rules.md § Re-renders](../agents/coding-rules.md#re-renders)
- [ADR-0018](./0018-frontend-library-stack.md) — frontend library stack
- Pull requests #334, #336, #337, #339 — the hand fixes this builds on

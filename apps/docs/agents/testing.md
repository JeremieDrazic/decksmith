# Testing

- Every exported function gets a colocated `.test.ts` **in the same session** as its implementation,
  in every layer: `domain`, `utils`, `services`, `web-ui`, `api-client`, `apps/api`.
- Minimum: the ordinary case and two that are not (absent input, invalid value, a likely misuse).
- Every component gets a story. `Playground` is the first export of every `*.stories.tsx`. Stories
  run interaction and accessibility checks in CI (Vitest browser mode, Playwright/Chromium).
- **A raw-SQL query (`$queryRaw` / `Prisma.sql`) gets an integration test against a real Postgres**,
  not just a mocked-Prisma unit test — a mock proves you called Prisma, never that the SQL is valid
  or that the database behaves. Name it `*.integration.test.ts`; it runs via `pnpm test:integration`
  and its own CI job, never `pnpm verify` (it needs a database). See the service integration tests
  in `test-strategy.md` and the model in `packages/services/.../card-service.integration.test.ts`.

> Why: in session 17, `parseThemeFromCookieString` had no test. Its misuse in `$getServerTheme` went
> undetected until end-to-end testing in the browser.

## The story standard

A component story file is a model only if it proves the component works, not just that it renders.
The reference components in [references.md](./references.md) meet this standard; imitate them.

- **`Playground` first**, then **one story per state** the component can be in: default, every
  variant that changes behaviour, and whichever of disabled / loading / empty / error / long-content
  the component has. A state with no story is a state nobody tested.
- **A `play` function for every interaction**, asserting three things:
  1. **Pointer _and_ keyboard** both drive it — click and the matching key (`Enter`/`Space`, arrows
     for a field, `Escape` to dismiss).
  2. **The callback fires** when it should, and **does not** when it should not (disabled, loading).
  3. **The accessible result** is correct: the `aria-*` state (`aria-checked`, `aria-expanded`,
     `aria-describedby`…), the role, and the accessible name — not just a visual class.
- **A `play` waits for what it acts on.** A popup moves focus to its field a moment after it opens,
  and a virtualized list mounts its rows one commit after its container. Type a key only once the
  field has focus (`waitFor(() => expect(field).toHaveFocus())`), and reach a row with `findBy…`,
  never `getBy…`. A step that skips the wait passes when the story runs alone and fails once the
  modules are warm: in file order, or in CI (2026-12-31: `main` went red on a release commit).
- **Anything that opens** (overlay, menu, sheet): focus moves in, `Escape` closes, focus returns to
  the trigger, and the background is inert.
- **Anything responsive**: a story at phone width as well as desktop. Set the width with
  `parameters: { viewport: { defaultViewport: 'mobile1' } }` — Vitest resizes the test browser, so a
  `useMediaQuery`-driven component renders its real mobile shape. Never import from Vitest in a
  story; the viewport parameter is the only hook you need.

Writing the `play` functions is not paperwork — if one reveals a bug or a missing state, fix it in
the same PR. That is the point of the standard, not a side effect.

# Test Strategy

_Validated: Session D (Phase 4.0.5) — 2026-06-08_

---

## Philosophy

**Test what can go wrong in a costly way.** No coverage targets — a value criterion. A test has
value if it:

1. Catches a class of bugs that would be hard to spot in review or at runtime
2. Documents a non-obvious behaviour (edge case, business rule)
3. Enables fearless refactoring

A test without value is debt: it must be maintained when code changes, with nothing gained in
return. Per-package coverage thresholds are dropped in favour of this criterion.

**TDD on pure layers.** For `packages/domain` and `packages/utils`, the workflow is Red → Green →
Refactor: write the test first, implement to make it pass, clean up. The test becomes the spec. For
`apps/api` and `packages/web-ui`, the workflow is "test-close" — tests written in the same session
as the code, before the feature is considered done.

---

## Tooling Overview

| Tool                         | Role                                        | Layers                                               | Status     |
| ---------------------------- | ------------------------------------------- | ---------------------------------------------------- | ---------- |
| Vitest                       | Unit + integration tests                    | All except E2E                                       | ✅ Active  |
| Storybook (`apps/storybook`) | Documentation + visual tests + interactions | `packages/web-ui`, `apps/web` components             | ✅ Active  |
| axe-playwright               | Accessibility audit on every story          | `apps/storybook` (CI via `test-storybook`)           | ✅ Active  |
| Testing Library              | Behaviour tests for complex components      | `packages/web-ui` (non-trivial interactions)         | ⬜ Planned |
| MSW (Mock Service Worker)    | Network interception                        | `packages/api-client`, `packages/web-ui`, `apps/web` | ✅ Active  |
| Playwright                   | Journey (E2E) tests on the assembled stack  | `apps/e2e`                                           | ✅ Active  |
| Docker PostgreSQL            | Real database for integration tests         | `packages/services` ✅ ; `apps/api` ⬜               | 🔄 Partial |

### Service integration tests (real Postgres) — #143 §5

`packages/services` has two kinds of test, kept apart:

- **Unit** (`*.test.ts`, mocked Prisma) — the branching logic: sort resolution, error paths, the
  Prisma calls' arguments. Run by `pnpm test` / `pnpm verify`, no infrastructure.
- **Integration** (`*.integration.test.ts`, **real Postgres**) — the `$queryRaw` / `Prisma.sql`
  queries whose behaviour lives in the database and that a mock can only pretend to run: full-text
  ranking, trigram autocomplete, array/JSON filters, the newest-print image join, stable pagination.
  Run by `pnpm test:integration`, in their own CI job (a `postgres` service container), **never**
  `pnpm verify` or the pre-commit hook — they need a database.

Determinism without a dedicated database: each fixture row carries a made-up token (see
`card-fixture.ts`) and each test queries its own token, so assertions see only fixture rows even
against a database that also holds the full Scryfall sync. Cleanup deletes just those rows — never a
TRUNCATE. The target is guarded to a throwaway local host (`integration-env.ts`), never production.

### Journey (end-to-end) tests — #143 §6

`apps/e2e` drives a real browser (Playwright) against the **assembled stack**: the built web app,
the built API, and a real Postgres + auth from the Supabase local stack. It is the net that unit
tests and stories cannot be — it proves a whole journey still works once the pieces are put
together. The package imports nothing from the application (architecture wall), only `@decksmith/db`
to seed the test account.

- **Where they run:** their own CI job, **required for merging**, on a fresh Supabase local stack
  (`supabase start`) so sign-in is real, same path as dev. Locally `pnpm e2e` runs them against the
  stack + `pnpm dev:app`. **Not** in `pnpm verify` or the pre-commit hook — slow and stateful.
- **Determinism + safety:** a global setup seeds (and first deletes) one fixed test account; the run
  **refuses any non-local database or auth host** (`e2e-env.ts`), so a journey never reaches
  production. On failure CI keeps the Playwright trace, screenshots and HTML report.
- **First journey:** sign in → dashboard → sign out. Each "Build a deck" step (#142) then ships its
  own journey on this same infrastructure (the browse step adds the card fixture it needs).

---

## Strategy by Layer

### `packages/domain` + `packages/utils`

**Pattern: TDD, Vitest, zero mocks.**

Pure functions take arguments and return a result — no side effects, no external dependencies, no
reason to mock. This is the simplest layer to test and the most important: it is where business
rules live.

**TDD workflow:**

```ts
// Write first (Red)
it('rejects a Commander deck with more than 100 cards');
it("rejects a card outside the commander's color identity");
it('accepts a valid 100-card mono-black deck');

// Implement to Green, then Refactor
```

**Rule:** if you need to mock something to test a function in `packages/domain`, that is a signal
the function is not pure — extract the side effect.

**`packages/utils` vs `packages/domain`:** mental test — "could this function be used in a non-MTG
app?" Yes → `packages/utils`. No → `packages/domain`. Both layers are tested the same way.

---

### `packages/schema`

**Pattern: Vitest, `safeParse`, edge cases.**

Zod schemas are contracts. Test the invalid cases the schema must reject and the boundary conditions
— not what Zod already guarantees (a `z.string()` rejecting `42` is not worth testing).

```ts
it('rejects a password shorter than 8 characters');
it('rejects an invalid email format');
it('trims whitespace from display name');
it('accepts exactly the minimum length boundary');
```

---

### `apps/api`

**Target pattern: Vitest + Fastify inject + real PostgreSQL Docker.**

Fastify supports in-memory injected requests — no real HTTP server, but a real Fastify instance with
all plugins. Combined with a real test PostgreSQL database, each test covers the full behaviour
end-to-end (route → plugin → Prisma → DB → DTO).

**Aspirational test DB setup in CI:**

```yaml
# .github/workflows/ci.yml (to be added once Docker PostgreSQL is configured)
services:
  postgres:
    image: postgres:16
    env:
      POSTGRES_PASSWORD: test
      POSTGRES_DB: decksmith_test
    ports:
      - 5432:5432
    options: >-
      --health-cmd pg_isready --health-interval 5s --health-timeout 5s --health-retries 5
```

Before running tests: `prisma db push --force-reset` against the test DB. The database starts clean
on every CI run.

**Test isolation:** `beforeEach` truncates the relevant tables. No transaction rollback for now —
simpler, sufficient.

---

**Current state (mocked DB):** Docker PostgreSQL is not yet configured in CI. Tests currently use
Vitest `vi.mock` to intercept `@decksmith/db` at the module boundary, providing controlled Prisma +
Supabase stubs. This is a known deviation from the target pattern.

The reason for the deviation: pnpm workspace symlinks prevent `__mocks__` directories from being
resolved by Vitest (it follows the symlink to `packages/db/src/` and looks for `__mocks__` there).
The current workaround is an async factory pattern:

```ts
vi.mock('@decksmith/db', () => import('@/test-utils/mocks/db.js'));
```

When Docker PostgreSQL is added to CI, these mocks will be replaced by real DB interactions, and the
mocking table entry for Prisma will become "do not mock."

**Current file structure:**

```
apps/api/src/
  test-utils/
    mocks/
      db.ts        → vi.mock factory for @decksmith/db (supabase + prisma stubs)
      config.ts    → vi.mock factory for @/config
    factories/
      auth-user.ts → buildAuthUser()
      prisma-*.ts  → buildPrismaUser(), buildPrismaPreferences()
    server.ts      → getApp() — builds a test Fastify instance
    inject.ts      → asUser(), asGuest() — typed inject wrappers
  modules/
    auth/
      auth-routes.ts
      auth-routes.test.ts   → 16 integration tests (inject + mocked DB)
    user/
      user-routes.ts
      user-routes.test.ts   → 15 integration tests (inject + mocked DB)
```

---

### `packages/web-ui` + `apps/storybook`

**Pattern: Storybook play functions + Testing Library for non-trivial behaviour.**

Storybook is the component development environment (stories-first). Play functions cover
interactions visible in Storybook. Testing Library completes the picture for behaviours that are not
visible: focus trapping, keyboard filtering, form validation.

**`apps/storybook` — separate app:**

```
apps/storybook/
  .storybook/
    main.ts     → stories: [
                    '../../packages/web-ui/src/**/*.stories.tsx',
                    '../../apps/web/src/components/**/*.stories.tsx'
                  ]
    preview.ts  → decorators: theme (dark/light), fonts
```

Stories remain **colocated** with their components (`Button.stories.tsx` next to `Button.tsx`).
`apps/storybook` is the aggregator — it knows where to find stories, not what they contain.

**`apps/web` components coupled to router or Zustand:** a Storybook decorator mocks the required
context. These mocks never ship in `apps/web`.

**MSW in Storybook:** for components that consume data, MSW intercepts at the network level via a
Storybook addon. The component makes a real fetch, TanStack Query handles it for real — only the
network response is controlled.

---

### `apps/e2e` (journey / E2E)

**Pattern: Playwright against the assembled stack. One journey per milestone step, shipped with the
step.**

The infrastructure and the first smoke journey (sign in → dashboard → sign out) landed in #143 §6
(see the "Journey (end-to-end) tests" section above). Each "Build a deck" step (#142) then adds the
one journey that proves it, on the same stack.

**Journeys to cover (one per milestone step):**

| Flow                                   | Milestone step       |
| -------------------------------------- | -------------------- |
| Sign in → dashboard → sign out (smoke) | #143 §6 (done)       |
| Browse and filter cards                | `/cards` browse      |
| Import a decklist and find the deck    | Decklist import      |
| Add and remove a card in the builder   | Minimal deck builder |
| Mark a card owned, see coverage change | Coverage             |
| Read the deck's cost                   | Deck cost (EUR)      |

**Journeys run as a required CI job on every PR** (fast enough on a seeded fixture, not the full
Scryfall sync), **not** in `pnpm verify` or the pre-commit hook. They are the last safety net, run
on the whole assembled stack.

---

## Mocking Strategy

**Core rule: mock at system boundaries, never inside.**

A system boundary is the edge between your process and the outside world.

| What                                 | Why mock                        | How                                |
| ------------------------------------ | ------------------------------- | ---------------------------------- |
| Supabase Auth SDK (HTTP)             | Remote calls, non-deterministic | `vi.mock` on specific methods      |
| `Date.now()` / `crypto.randomUUID()` | Non-deterministic               | `vi.setSystemTime()`               |
| Email sending (Phase 5+)             | Irreversible side effect        | Stub that captures without sending |
| Network requests (frontend)          | Control responses               | MSW — intercepts at network level  |

| What                 | Why NOT mock                                | Alternative                                   |
| -------------------- | ------------------------------------------- | --------------------------------------------- |
| Prisma               | Mock ≠ real SQL behaviour                   | Real test database (currently mocked — see §) |
| `packages/domain`    | Pure functions — calling them costs nothing | Call directly                                 |
| `packages/schema`    | Zod schemas — parsing costs nothing         | Use directly                                  |
| TanStack Query hooks | Hides data flow bugs                        | MSW instead                                   |

> **Note on Prisma mocking:** `apps/api` currently mocks Prisma via `vi.mock` (see `apps/api`
> section above). This is a temporary measure pending Docker PostgreSQL in CI — not a strategic
> choice. The intent remains "never mock Prisma; use a real database."

**Prefer stubs over mocks.** A mock that asserts `expect(fn).toHaveBeenCalledWith(args)` breaks on
every internal refactor, even when observable behaviour is unchanged. Test behaviour, not
implementation.

**Test double vocabulary:**

- **Stub**: returns a fixed value, no call verification
- **Mock**: verifies calls (how many, with what args) — use sparingly
- **Spy**: wraps the real implementation to observe calls
- **Fake**: a working simplified implementation (e.g. in-memory DB)

---

## Test Data — Factories

Seeds (`packages/db/seed.ts`) are for development data, not tests. Tests use **factories** colocated
with the tests that use them.

```ts
// apps/api/src/__tests__/factories/deck.ts
export function buildDeck(overrides?: Partial<Deck>): Deck {
  return {
    id: crypto.randomUUID(),
    name: 'Test Deck',
    format: 'commander',
    userId: crypto.randomUUID(),
    createdAt: new Date(),
    ...overrides,
  };
}
```

Each factory creates a valid object with sensible defaults. Overrides allow testing specific cases
without repeating the full structure.

For integration tests that need data in the DB, factories create the TS object — an
`insertDeck(db, buildDeck())` helper inserts it and returns the created record.

---

## CI Structure

### Current state (`.github/workflows/ci.yml`)

Three required jobs on every PR (#143 §4–§6):

```
Every PR
├── Verify                               → pnpm verify (the one command equal to CI): format, lint
│                                           (walls + type-aware), walls probe, effects ratchet, knip,
│                                           dupes, typecheck, all Vitest tests, Storybook tests.
│                                           Infra-free, so "green locally = green in CI".
├── Integration (services, real Postgres)→ pnpm test:integration on a postgres:17 service container
│                                           (#143 §5) — the $queryRaw queries a mock cannot exercise.
└── Journey tests (e2e, real stack)      → pnpm e2e on the full Supabase local stack with the API +
                                            web built and started (#143 §6) — the assembled-stack net.
```

The two infra jobs (Integration, Journey) are kept out of `pnpm verify` precisely so it stays
infra-free; each is its own required check on `main`.

### Aspirational structure (target — not yet implemented)

```
Every PR (target: < 3 min)
├── typecheck        → pnpm typecheck
├── lint             → oxlint (< 1s)
├── format:check     → oxfmt
├── unit tests       → packages/domain, packages/utils, packages/schema (Vitest, no DB)
├── api tests        → apps/api (Vitest + Fastify inject + PostgreSQL Docker service)
└── component tests  → packages/web-ui (Vitest + jsdom + MSW)

On main only
├── E2E              → Playwright (critical flows)
└── Storybook build  → verify the build does not break
```

**Why the split (when implemented):** E2E tests take several minutes and are naturally more fragile.
Blocking every PR on them would slow merges without adding much signal — `apps/api` integration
tests already cover server behaviour. E2E is the last safety net, not the first.

**Turborepo caching:** per-package tests are cached by Turborepo. If `packages/domain` has not
changed, its tests do not re-run. Only packages touched by a PR are retested.

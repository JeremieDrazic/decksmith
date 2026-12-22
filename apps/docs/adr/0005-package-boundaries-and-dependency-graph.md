# ADR-0005: Package Boundaries and Dependency Graph

**Last Updated:** 2026-12-15  
**Status:** Active  
**Context:** Decksmith

> **Enforced, not just documented (2026-12-15, #143 §1).** The dependency rules below are now
> machine-checked: each zone has a `no-restricted-imports` override in
> [`.oxlintrc.json`](../../../.oxlintrc.json), and `scripts/prove-walls.mjs` (`pnpm walls:prove`)
> plants a forbidden import per wall to prove each one still refuses, and fails if any workspace
> package has no wall. Where this prose and `.oxlintrc.json` disagree, the config wins and this ADR
> is fixed.

---

## Context

The monorepo structure (ADR-0002) allows code sharing, but **without clear boundaries**, packages
become tightly coupled and the architecture degrades into a monolith.

Critical architectural rules from CLAUDE.md:

- **Prisma models never exposed outside API**
- **All boundaries use DTOs from `packages/schema`**
- **Domain logic only in `packages/domain`**
- **`apps/*` orchestrate, don't implement business rules**
- **No circular dependencies**

This ADR defines the **dependency graph** and **enforcement strategy** to maintain these boundaries.

## Current Decision

We enforce **unidirectional dependency flow** with explicit package boundaries:

### Package Dependency Rules

**Core Contracts** (zero dependencies):

- **`packages/schema`**: Zod DTOs only. No dependencies (only Zod as peer dependency)
- **`packages/tokens`**: Design primitives (colors, spacing, fonts). No dependencies
- **`packages/config`**: Shared tooling configs. DevDependencies only

**Domain Logic** (depends on contracts):

- **`packages/domain`**: Pure functions. Depends **only** on `schema`
  - No I/O, no HTTP, no database, no React

**Infrastructure Packages** (depends on contracts):

- **`packages/db`**: Prisma schema and client. Depends **only** on `schema`
  - Prisma models are **never exported** outside this package
  - Only consumed by `apps/api` and `apps/worker`
- **`packages/scryfall`**: External API client (Scryfall). Depends on `schema` and `domain`
  - `domain` is pure (no I/O), so importing its MTG types/helpers stays provider knowledge, not a
    cross-layer leak. (The original ADR said "only `schema`"; `normalizeCard` has used `domain`
    since Phase 3.1 — corrected here.)
- **`packages/pdf`**: PDF generation. Depends on `domain` and `schema`
  - Used **only** by `apps/worker`

**Client Packages** (depends on contracts and clients):

- **`packages/api-client`**: Typed HTTP client. Depends on `schema`
- **`packages/query`**: TanStack Query hooks. Depends on `api-client` and `schema`

**UI Packages** (depends on design tokens):

- **`packages/web-ui`**: React components. Depends on `tokens`, `utils`, and — by exception —
  `domain`
  - **`web-ui → domain` is the one deliberate exception (ADR-0016).** Pure domain utilities (MTG
    colour/mana logic) reach the client _only_ through `web-ui`; `apps/web` itself still cannot
    import `domain`. Because `domain` is pure, the UI layer stays free of I/O.
- **`packages/native-ui`**: React Native components. Depends on `tokens`, `utils`, and `domain`
  (same exception as `web-ui`)

**Packages added since the initial graph** (2026-12-15):

- **`packages/utils`**: Tiny isomorphic helpers (pure, no framework). Depends **only** on `schema`.
  Importable by every zone **except `domain`** (which stays strictly `schema`-only).
- **`packages/services`**: Server-side orchestration
  ([ADR-0024](./0024-service-layer-architecture.md)). Depends on `schema`, `db`, `domain`,
  `scryfall`, `utils`. Consumed **only** by `apps/api` and `apps/worker`. Returns business values;
  DTO mapping happens in the route.
- **`packages/i18n`**: Shared translations ([ADR-0025](./0025-i18n-strategy.md)). Depends **only**
  on `schema`. A client concern — never imported by `apps/api` or `apps/worker`.
- **`packages/test-utils`**: Test infrastructure (MSW, query wrappers, factories). Depends **only**
  on `schema`. Used from test files; never shipped.

### Application Dependency Rules

- **`apps/web`**: Web app (TanStack Start — SSR + SPA hybrid, ADR-0016)
  - Can use: `schema`, `api-client`, `query`, `web-ui`, `tokens`, `utils`, `i18n`
  - **Cannot use**: `db`, `domain`, `scryfall`, `pdf`, `native-ui`, `services`
  - **Route loaders** (server-side code in `apps/web`) are subject to the same restrictions — they
    may only call `apps/api` via HTTP. Direct imports of `packages/db` or `packages/domain` in
    loaders are forbidden even though loaders run server-side.

- **`apps/mobile`**: Mobile app (future)
  - Can use: `schema`, `api-client`, `query`, `native-ui`, `tokens`, `utils`, `i18n`
  - **Cannot use**: `db`, `domain`, `scryfall`, `pdf`, `web-ui`, `services`

- **`apps/api`**: HTTP API
  - Can use: `schema`, `domain`, `db`, `scryfall`, `services`, `utils`
  - **Cannot use**: `query`, `api-client`, `pdf`, `*-ui`, `tokens`, `i18n`
  - **Critical**: Prisma models never leak outside this app

- **`apps/worker`**: Background jobs (PDF generation)
  - Can use: `schema`, `domain`, `pdf`, `scryfall`, `db`, `services`, `utils`
  - **Cannot use**: `query`, `api-client`, `*-ui`, `tokens`, `i18n`

- **`apps/e2e`**: Journey (end-to-end) tests — drives a real browser against the assembled stack
  (#143 §6)
  - Can use: `db` **only**, and `schema` for its types — to seed the test fixture, exactly as the §5
    service integration tests reach the database directly. Nothing else.
  - **Cannot use**: `web-ui`, `native-ui`, `query`, `api-client`, `services`, `domain`, `scryfall`,
    `pdf`, `tokens`, `i18n` — it reaches the application only through the browser and the API over
    HTTP. Importing the app's logic or UI would let a journey shortcut the very assembly it exists
    to test.

### Dependency Graph Visualization

```
Layer 1: Contracts (zero dependencies)
  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐
  │   schema    │  │   tokens    │  │   config    │
  └──────┬──────┘  └──────┬──────┘  └─────────────┘
         │                │
         │                │
Layer 2: Domain & Infrastructure
         │                │
    ┌────┴────┬──────────┬┴─────────┬──────────┐
    │         │          │          │          │
┌───▼───┐ ┌──▼──┐  ┌────▼────┐ ┌───▼────┐ ┌──▼──────┐
│domain │ │ db  │  │scryfall │ │api-    │ │web-ui/  │
│       │ │     │  │         │ │client  │ │native-ui│
└───┬───┘ └─────┘  └─────────┘ └────┬───┘ └─────────┘
    │                               │
    │                               │
Layer 3: Derived Services
    │                               │
┌───▼───┐                       ┌───▼───┐
│  pdf  │                       │ query │
└───┬───┘                       └───┬───┘
    │                               │
    │                               │
Layer 4: Applications
    │                               │
    ├───────────────────────────────┼──────────┐
    │                               │          │
┌───▼───┐                       ┌───▼───┐ ┌───▼────┐
│ worker│                       │  web  │ │ mobile │
└───────┘                       └───────┘ └────────┘
    │
    │ (also uses db)
    │
┌───▼───┐
│  api  │
└───────┘
```

### Enforcement Strategy

**Enforced today** (#143 §1, 2026-12-15):

- **`no-restricted-imports` per zone** in [`.oxlintrc.json`](../../../.oxlintrc.json): one override
  per workspace zone, denying the `@decksmith/*` packages that zone may not import. Any forbidden
  import fails `pnpm lint` (the CI **Lint** job). Rules match the package-root specifier
  (`@decksmith/db`) — the way the repo imports; deep subpaths do not resolve (single `.` export per
  package) and relative escapes across packages break the build, so both are caught upstream.
- **`scripts/prove-walls.mjs`** (`pnpm walls:prove`): plants one forbidden import per wall and
  asserts lint refuses it — a wall that has never failed is indistinguishable from no wall. It also
  asserts **every workspace package has a wall override**, so a new package added without a decided
  zone fails the check.
- **No circular dependencies**: `import/no-cycle` (already in `.oxlintrc.json`).
- Internal dependencies still use the pnpm `workspace:*` protocol.

**Not adopted**: `@manypkg/cli` — the oxlint rules + probe cover the dependency-direction checks we
needed without another dependency.

## Rationale

### Why These Boundaries

1. **`packages/schema` has zero dependencies**
   - DTOs are **contracts**, not implementations
   - Must be stable, minimal, focused
   - Both frontend and backend depend on it → it cannot depend on either

2. **`packages/domain` only depends on `schema`**
   - Pure domain logic (deck validation, print layout, card parsing)
   - No I/O → fully testable without mocks
   - Aligns with **"Deterministic behavior"** and **"Separation of concerns"**

3. **Prisma models never leave `packages/db`**
   - Prisma models contain DB-specific types (`Decimal`, `Json`, relations)
   - Exposing them couples consumers to Prisma implementation
   - Instead, `apps/api` converts Prisma models → `schema` DTOs at the boundary
   - Aligns with **"All boundaries use DTOs"**

4. **`apps/api` and `apps/worker` can use `db`, but `apps/web` cannot**
   - Frontend cannot directly access database (security, architecture)
   - `apps/web` uses `api-client` to talk to `apps/api`
   - Enforces client-server boundary

5. **`packages/pdf` only used by `apps/worker`**
   - PDF generation is CPU-intensive, belongs in background jobs
   - Not needed in `apps/web` (web calls worker via API)
   - Aligns with **"PDF generation only in worker"**

6. **UI packages (`web-ui`, `native-ui`) depend only on `tokens`**
   - UI components should not know about business logic
   - Only depend on design primitives (colors, spacing)
   - Makes components reusable and testable

### Why Unidirectional Flow

**Data flows one direction: contracts → domain → apps**

```
schema → domain → api → web
  ↓        ↓       ↓
  └───→ pdf  ───→ worker
```

**Benefits**:

- **No circular dependencies**: Impossible by design
- **Predictable changes**: Changing `schema` affects downstream, never upstream
- **Easy testing**: Pure packages (`schema`, `domain`) have no dependencies, easy to test
- **Clear mental model**: Dependencies always point toward apps, never back

This aligns with **"Minimal coupling"** and **"Clarity over cleverness"**.

## Trade-offs

**Benefits:**

- **Clear architecture**: Dependency graph makes system structure obvious
- **Prevents coupling**: Rules catch violations before they become tech debt
- **Easier refactoring**: Changes are localized by boundaries
- **Testability**: Pure packages (`domain`, `schema`) are trivial to test
- **Enforces architectural rules**: CLAUDE.md principles are checked, not just documented

**Costs:**

- **Requires discipline**: Developers must understand and respect boundaries
- **May feel restrictive**: "Why can't I just import this directly?"
- **Indirection overhead**: DTOs at boundaries add conversion code
- **Initial friction**: Setting up boundaries takes time upfront

**Risks:**

- **Workarounds**: Developers may bypass boundaries if rules feel too strict
  - **Mitigation**: Document **why** each rule exists in this ADR
- **Boundary erosion**: Over time, boundaries may weaken without enforcement
  - **Mitigation**: Add automated checks (`@manypkg/cli`, ESLint plugins)
- **Over-abstraction**: DTOs at every boundary can add boilerplate
  - **Mitigation**: Only use DTOs at **system boundaries** (API, DB), not internal package
    boundaries

## Evolution History

### 2026-12-20: `apps/e2e` zone added (#143 §6)

- Added the journey-test package `apps/e2e` with its own wall: it drives a browser against the
  assembled stack and imports nothing from the application's logic or UI — only `db` (and `schema`
  types) to seed the test fixture, the same precedent as the §5 service integration tests. The wall
  is enforced in `.oxlintrc.json` and proven by `scripts/prove-walls.mjs`.

### 2026-12-15: Graph updated + walls enforced (#143 §1)

- Added the packages created since the initial graph: `services` (ADR-0024), `utils`, `i18n`
  (ADR-0025), `test-utils`, and their allowed importers.
- Documented the two deliberate exceptions: `web-ui`/`native-ui` → `domain` (ADR-0016) and
  `scryfall` → `domain` (pure MTG types; the original "only `schema`" was already false in the
  code).
- Moved enforcement from "future tooling" to **enforced**: `no-restricted-imports` per zone in
  `.oxlintrc.json` + `scripts/prove-walls.mjs` (every wall proven to refuse, every package required
  to have a wall).

### 2026-05-31: Route loader constraint added (TanStack Start — ADR-0016)

- `apps/web` adopts TanStack Start, which allows server-side code in route loaders
- Clarified that loaders in `apps/web` are subject to the same package restrictions as client code
  in `apps/web` — loaders may only call `apps/api` via HTTP, never import `packages/db` directly

### 2026-01-08: Initial decision

- Defined dependency graph for all 11 packages and 4 apps
- Established unidirectional flow (contracts → domain → apps)
- Documented enforcement strategy (pnpm workspace protocol, future tooling)

## References

- CLAUDE.md - Architectural rules (non-negotiable)
- [Hexagonal Architecture](https://alistair.cockburn.us/hexagonal-architecture/) - Influence for
  domain/infrastructure separation
- [@manypkg/cli](https://github.com/Thinkmill/manypkg) - Monorepo validation tool
- Related ADR: ADR-0002 (Monorepo structure establishes workspace protocol)

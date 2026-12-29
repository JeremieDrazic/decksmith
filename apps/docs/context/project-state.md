# Project State

_Updated: 2026-12-29 (multi-value filters #269–#283: operator in the field's label row, rarity /
finish / format multiple with OR, card-type any/all, `pnpm ds:ratchet`; before that picker v2
#251–#262, then the mobile review #263–#267: sheet scroll fixes, keyword operator on `ToggleGroup`
`fill` with a sliding indicator and `SegmentedControl` removed, sub-page breadcrumb header kept
pinned, mobile fields showing their selection as chips). Earlier: 2026-12-27 (selector rework on the
search-location rule, #246–#250). Earlier: 2026-12-22 (#143 §5 "references + story standard": PR 5a
merged as **#162**, PR 5b merged as **#164**; PR 5c for `docs/story-play-overlay` — the overlay /
field / responsive components' `play` functions, completing §5; §3 "effects" merged as PR #161; §2
"generic guardrail tools" merged as PR #159; §1 walls merged as PR #158). Shifted to **product
learning mode** (#141, PR #145 → **v1.14.0**): agents implement in every zone, Jérémie decides &
reviews, whole-PR delivery (no file-by-file). Agent rules now live once under `apps/docs/agents/`,
with `AGENTS.md` (by-action, also read by Codex) and `CLAUDE.md` (@import) as thin indexes.
Re-sequenced the roadmap around a cross-phase **"Build a deck"** milestone (#142, PR #153; GitHub
milestone #3 + issues #146–#152). **#143 "Guardrails" is complete** (8 PRs, #156–#169). ADR-0035
(SSR data-fetching — `QueryClient` in router context) is now **Active and merged**: the card-browser
design reference + `prototypes/` import wall (**#163**), the ADR (**#144**) and the SSR wiring
(**#171** — one `QueryClient` per request, the shared `cardSearchQueryOptions` factory, loader +
hook pattern). Codex has handed off the reviewed card-browser reference; **Claude Code now owns the
production implementation**. Current work: the **"Build a deck"** milestone — step 1, the production
`/cards` browse page: filters, states and mobile sheet sub-pages shipped; the selector/floating
rework (#207/#208) is done (#246–#250). This file describes the **current** state only; per-session
history lives in `decisions-log.md`, the merged PRs, and git — see also `retrospectives/`._

---

## Environment

| Variable                    | Status                                                                                                       |
| --------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `DATABASE_URL`              | ✅ **Dev** = Supabase local stack (`127.0.0.1:54322`); **prod** = cloud pooler, server `.env` only (#143 §0) |
| Supabase project            | ✅ Cloud project is **production-only**; dev + journey tests run on the local stack (`supabase start`)       |
| `SUPABASE_URL`              | ✅ Dev `http://127.0.0.1:54421` (API port moved off 54321 — CleanMyMac clash); prod on the server only       |
| `SUPABASE_ANON_KEY`         | ✅ Dev = fixed public local demo JWT (`.env.example`); prod `sb_publishable_*` on the server                 |
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ Dev = fixed public local demo JWT; prod `sb_secret_*` on the server only                                  |
| `COOKIE_SECRET`             | ✅ Configured (real 64-char secret)                                                                          |
| `NODE_ENV`                  | ✅ `development` — required for `secure: false` cookies on localhost                                         |
| Redis                       | ✅ Dev: `docker-compose.yml` (localhost:6379, passwordless). Prod: internal container                        |
| `REDIS_PASSWORD`            | ✅ Prod only — server `~/apps/decksmith/.env` (never committed; `openssl rand -hex 32`)                      |
| `.env.example`              | ✅ Up to date — dev ports now **API 3100 / web 3101** (`VITE_API_URL=http://localhost:3100`)                 |

---

## What's Working (today)

**Quality gates** — `pnpm lint` (oxlint, **now `--type-aware`**: tsgolint type-checked rules on),
`pnpm format:check` (oxfmt), `pnpm typecheck` (TypeScript 7), `pnpm walls:prove` (architecture
walls, #143 §1), `pnpm knip` (dead files/exports/duplicates, #143 §2), `pnpm dupes` (jscpd
duplication ratchet ≤ 1.3 %, #143 §2), `pnpm effects:ratchet` (every React effect in a named `use-*`
hook, total frozen at a budget, #143 §3): 0 errors. Size ratchets (lines/function 222, lines/file
397, depth 4, params 4) are oxlint rules frozen at today's worst source value, may only go down;
`react/exhaustive-deps` is on. `pnpm test`: 362 passing (30 domain · 76 schema · 56 api · 24
api-client · 21 query · 23 utils · 41 web-ui · 50 services · 14 web · 22 scryfall · 5 worker).
Storybook tests run as **Vitest browser tests** (Playwright/Chromium) — interaction + a11y
(`a11y.test: 'error'`) on every story, via `@storybook/addon-vitest` (migrated off the deprecated
jest `test-runner`, #129; jest is gone from the repo).

**Backend** — Fastify API (`pnpm dev:api` → `localhost:3000`): user CRUD + all 7 auth routes
(register, login, logout, refresh, forgot/reset-password, `GET /me`), **card search — four public
`/api/v1/cards` routes (`search` / `:id` / `:id/prints` / `autocomplete`) + `card-mapper`, #124**,
Zod type provider, error handler with `ServiceError` exception mapper (ADR-0024;
`CARD_NOT_FOUND → 404`), auth plugin (`app.authenticate`), rate limiting + CORS. All orchestration
in `packages/services`; routes are HTTP glue.

**Database** — Prisma 7 schema (18 models — `SyncState` added for worker sync bookkeeping, ADR-0031;
`CardFace` for multi-face cards, ADR-0029; `Card` + `CardPrint` gained the search-support fields of
ADR-0032 — `rarities`/`finishes`/`firstReleasedAt` and `releasedAt`/`setName`) synced to Supabase
via session pooler; Supabase client working from `packages/db`. RLS policies applied and verified (4
policies on the `authenticated` role — defense-in-depth, the API bypasses RLS; ADR-0022, session
25).

**Frontend** — `pnpm dev:web` → `localhost:3101` (or `pnpm dev:app` = api + web). TanStack Start
SSR: auth pages (login, register, forgot-password), `_authenticated` guard (`beforeLoad` + SSR
cookie forwarding, ADR-0023), dashboard, root redirect by auth state. Cookie-based theme + language
(SSR-safe, no FOUC/FOUT), i18n EN + FR from `packages/i18n` (ADR-0025). **Authenticated app shell**
(#136): full-height rail (204/68 fold) + top bar + floating bottom-nav, one nav mounted at a time
(no double landmark), focus mode + fold seeded by `wide`/`folded` cookies read in the
`_authenticated` loader (no hydration flash) and corrected via `useIsHydrated`; `AccountMenu`
(avatar + theme/language/`useLogout`); solid-accent `Tooltip`. Continuous `bg`, document scroll.

**Worker** — `apps/worker` (`pnpm dev:worker`, or `pnpm dev:backend` for Redis + api + worker):
`scryfall-card-sync` job on BullMQ (daily cron, concurrency 1, idempotent retries), writing
`Card`/`CardPrint`/`CardFace` via Prisma directly (ADR-0030). Composes the 3.1 bricks →
`chunkAsyncIterable` → `groupChunk` (dedup, FK order) → `upsertChunk` (per-chunk transaction). Redis
via `docker-compose.yml` (dev). One-off trigger `pnpm worker:sync:once`. **Deployed in prod** (PR
#111): 4th GHCR image, internal Redis container (`internal` network only, requirepass + AOF +
`redis-data` volume), `depends_on: service_healthy`; daily cron 06:00 UTC live and verified.

**Packages** — `tokens` (tokens.css single source of truth), `web-ui` (~40 components + hooks, all
Base UI + semantic tokens), `domain` (MTG color/mana logic), `schema` (Zod DTOs + stable error
codes), `scryfall` (raw Scryfall Zod schemas + `normalizeCard` + `isCollectibleCard` + bulk client:
`getBulkDataInfo` / `fetchBulkStream` (gzip) / `streamNormalizedCards` (JSONL via readline),
provider knowledge), `api-client` (+ `cards` module: `search`/`autocomplete`/`getCard`/
`getCardPrints`), `query` (+ `useCardSearch` — paginated, `keepPreviousData`), `services` (+
`card-service`: `searchCards` / `getCardWithPrints` / `getCardPrints` / `autocompleteCards` via
`$queryRaw` + `Prisma.sql`, smoke-tested), `test-utils`, `utils` (+ `chunkAsyncIterable`,
`makeContainsPattern`, `toQueryString`), `i18n`, `db`. `schema` also exports a `toPaginated` runtime
builder beside `makePaginatedSchema`. Build pipeline compiles packages to `dist/`; `apps/api` runs
compiled `node dist/index.js`.

**Production** — fully deployed, see Infrastructure below.

**Observability & Release** — API docs (Scalar) at `/api/reference`; error tracking via self-hosted
GlitchTip (`@sentry/node` + `@sentry/react`, prod-only, no-op in dev), web stacks de-minified via
source maps uploaded to GlitchTip per release; automated SemVer releases (semantic-release,
ADR-0028) surfaced at `GET /api/version` + web footer (currently `1.11.3`); external uptime (Better
Stack); infra dashboard (Homepage) at `dashboard.<domain>`.

---

## What's NOT Working / Blockers

- The 81 rows the sync skips are edge layouts (likely `reversible_card` — `oracle_id`/`cmc` live on
  the faces, not top-level) that fail `ScryfallCardSchema`. Small (0.09%), not a bug; a follow-up
  may handle/filter them explicitly instead of logging them as "invalid".
- `apps/mobile` is an empty shell
- OAuth providers (Google, GitHub) not yet enabled in Supabase dashboard
- Supabase email confirmation **disabled** (dev-only) — re-enable before production or when the
  email confirmation flow is implemented
- DB seed creates orphaned `User` profiles (no matching `auth.users` row) — usable for DB
  exploration, not for auth testing; full fix needs `supabase.auth.admin.createUser()` before
  seeding
- `apps/api` tests use mocked Prisma/Supabase — real-DB CI (Docker PostgreSQL) pending, see
  `test-strategy.md`
- Dev Postgres is now the **Supabase local stack** (`supabase start`, needs OrbStack); Redis still
  via `docker-compose.yml`. Local DB seeded with real card data from a prod backup (#143 §0)
- Deploy workflow actions target deprecated Node 20 — bump in a future session
- Storybook preview: brief light-theme flash on story change (cosmetic)
- Postgres log noise: `42P01`/`3F000` on `supabase_migrations.schema_migrations` (we use Prisma
  `db:push`, not Supabase CLI migrations) — to investigate

**Dev gotchas** — after `pnpm install`, regenerate the Prisma client
(`pnpm --filter @decksmith/db db:generate`); after route changes, regenerate `routeTree.gen.ts`
(start `pnpm dev:web`, then Ctrl-C).

---

## Card browser design reference

The reviewed design is executable in Storybook under **Screens / Card browser** and **Patterns**. It
covers desktop/mobile results, detail and editions, shared controls, local interactions, both
themes, and pending/empty/error states. Start with the
[implementation handoff](../design/card-browser-implementation.md), which maps the reviewed
rendering to existing contracts and explicitly lists missing data and decisions. The prototype uses
local fixtures and does not complete the production browse milestone. Shared controls, shell density
and surface tokens also apply to existing app consumers.

The consolidated design worktree has passed 535 Storybook interaction/accessibility tests, 68 web
tests and 86 web-ui tests, plus the complete verification chain, static builds and visual checks.
Current main through #167 is integrated, including automatic Field associations and the unified
verify/review commands. The seven pattern guides, direct composition stories and SearchableSelect
API/state documentation form the handoff. Specialist frontend/UI/accessibility findings are fixed.
PR #163 still requires the cross-agent Claude review before merging; the local Claude CLI was not
authenticated during consolidation. Production acceptance still requires route/query integration,
full-dataset filtering and user-scoped inventory/deck data.

## Next Up

**Milestone "Build a deck"** (roadmap top, #142) is the current focus — and the first work done in
**product learning mode** (agents implement everywhere, Jérémie decides & reviews; #141). Steps in
order, one small PR each; each ships its journey test on the infrastructure from #143:

1. **`/cards` browse page** — the trial run. Route scaffold (#138) + SSR foundation (#171) exist;
   the production browse UI is shipped (ported from the reviewed reference #163): URL-driven filters
   with chips (colours/identity/rarity/mana value, format, edition #212, finish #205, card type
   #209, Oracle #210, keyword #227/#228), sort, pagination, ready/skeleton/empty/error, responsive
   with mobile sheet sub-pages (#241–#245), each with its journey step. The selector rework on the
   search-location rule (`design-rules.md`; #207/#208) is done — #246 `SearchableSelect` (search
   inside the popup, `inline` for sheet sub-pages), #247 `SearchableMultiSelect` on the same model,
   #248 edition/keyword sub-pages on `inline`, #249 format on the rule, #250 Storybook Patterns.
   Picker v2 (#251–#262): trailing checks, chips in the multi-select trigger (also kept in the
   active-filters area), popup header, keyword any/all in the popup (titled, usable before any
   pick), evergreen keywords as `SuggestionChips` under the field. Mobile review (#263–#267): sheet
   scroll fixes, the operator on `ToggleGroup` `fill`, a pinned breadcrumb sub-page header, mobile
   fields (`SheetStackRow`) showing their selection as chips. Multi-value filters (#269–#283, agreed
   after a market benchmark + Storybook exploration): values of one field combine with OR, nothing
   chosen = all (no "All" item); rarity (#272), finish (#273) and format (#274 API `formats`, #277
   UI) are multiple choices; the any/all operator sits in the field's label row (`MatchOpControl`:
   keyword #271 default Any, card type #279/#281 default All); the panel uses the DS labels and
   toggles (#269), the sub-page list scrolls in its own well (#270), the `ToggleGroup fill`
   indicator takes the pressed item's shape and border (#278), the desktop panel's double scroll is
   gone (`DrawerBody` relative, #276). The rule is in `design-rules.md` and enforced by
   `pnpm ds:ratchet` in `pnpm verify` (#283). Remaining: stats filters (UI decision), price (Phase
   8), card detail (#174). Short retrospective before step 2.
2. **Decklist import (text) + deck CRUD** — plain-text (Moxfield / Archidekt / MTGO) + MTGA export;
   `.cod` / CSV / Excel deferred to a separate "richer import" issue. Spec: `deck-management.md` §
   Importing a Decklist.
3. **Minimal deck builder** — add/remove cards from `/cards` or search; no stats or validation yet.
4. **Coverage (owned / to proxy)** — the smallest collection slice (owned cards + quantities).
5. **Deck cost in EUR (unowned)** — from `CardPrint.prices` (already synced); unknown when no EUR,
   never USD-converted.

**Sequencing:** #141 (product learning mode) ✅ merged → #142 (this re-sequencing) → **#143**
(guardrails: import walls, `pnpm verify`, journey-test infra, prod/db protection) lands before the
milestone is enforced. `/cards` is already underway in parallel.

**Moved behind the milestone** (backlog, not dropped): header spotlight (+ its DECKS/COLLECTION
groups); #113 MTG enum unification; Scryfall backlog #100–#108; `foil`→`finish` (#85); GIN on
`Card.keywords`; OAuth + email confirmation; consolidation P1 (service-layer walkthrough);
source-map E2E validation.

---

## Open PRs

- None. The multi-value filters (#269–#283) are merged. Follow-ups: #282 (the three older DS
  overrides the ratchet allows), #256 (invalid-field focus ring), the any/all operator not shown in
  the active-filter chips.
- Recently merged: the `/cards` filters (#205–#228), mobile sheet sub-pages (#241–#245), SSR wiring
  (#171), ADR-0035 (#144), card-browser reference (#163). `#143` "Guardrails" complete (#156–#169).

---

## Infrastructure (production)

- **Live** at `decksmith.<domain>`, path-routed behind Traefik: `/api` (API), `/` (web SSR), `/docs`
  (VitePress), `/design-system` (Storybook). Register/login verified end-to-end (same-origin
  cookies).
- **Traefik** owns 80/443 on the VPS, label-driven routing over the shared `proxy` network, wildcard
  TLS via ACME DNS-01 (auto-renew). ADR-0026 + `apps/docs/deployment/reverse-proxy.md`.
- **Deploy pipeline**: `.github/workflows/deploy.yml` builds 4 GHCR images (api / web / statics /
  worker) → scp `deploy/compose.yml` + SSH (`set -euo pipefail`) `docker compose pull && up -d`.
  Deployed SHA pinned as `IMAGE_TAG` in the server `.env`. Secrets: `VPS_HOST`, `VPS_USER`,
  `VPS_SSH_KEY` (dedicated ed25519 key). GHCR images public.
- **Worker + Redis** (PR #111, ADR-0030/0031): the `worker` container (headless BullMQ consumer,
  daily Scryfall sync) and an internal `redis` container (digest-pinned, requirepass + AOF +
  `redis-data` volume, healthcheck) run on the `internal` network only — never Traefik-routed. The
  worker waits on `depends_on: redis service_healthy`; cron 06:00 UTC. One-off:
  `docker compose exec worker node dist/sync-once.js`.
- **Server-side `~/apps/decksmith/.env`** (never committed): `DECKSMITH_HOST`, `CORS_ORIGIN`,
  `DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `COOKIE_SECRET`, `REDIS_PASSWORD`,
  `IMAGE_TAG`. `NODE_ENV` unset → `production` (secure cookies, `trustProxy`).
- **DNS**: wildcard record → VPS via API-capable provider. Traefik dashboard behind IP-allowlist +
  basic auth. Infra secrets live only in server-side `~/infra/.env`.
- **Observability**: self-hosted **GlitchTip** (error tracking) at `monitoring.<domain>` in
  `~/infra/glitchtip/`; **Better Stack** (external uptime) on `/api/health` + web root; **Homepage**
  infra dashboard at `dashboard.<domain>` in `~/infra/homepage/` (basic auth, reuses the Traefik
  dashboard middleware). All observability config lives on the VPS, never in the repo.
- **Releases**: semantic-release heads the deploy pipeline (ADR-0028) — git tag + GitHub Release +
  root `package.json` bump (`chore(release) [skip ci]`), version baked into images and surfaced at
  `/api/version` + web footer. CI secrets added: `VITE_SENTRY_DSN`, `SENTRY_URL`,
  `SENTRY_AUTH_TOKEN`.

---

## Current Branch

- **#143 "Guardrails"** (last of the #141→#142→#143 trilogy) in progress, delivered in 8 ordered
  PRs. **PR 1 / §0 "protect production" = PR #156** (`chore/protect-production`): dev/prod DB split
  on a **local Supabase stack in Docker**, baseline migration + deploy applies migrations (one-shot
  `decksmith-migrate` image), `db:push`/seed/`migrate reset` guarded local-only, branch protection
  on `main`. **Prod cutover done + merged + deployed 2026-12-15**: baseline `resolve --applied` in
  prod (backup taken + restore-tested), PR #156 merged, and the first deploy on the new flow
  succeeded — the `migrate` container ran `migrate deploy`, found the baseline already applied, and
  `api`/`worker` restarted. The `decksmith-migrate` GHCR package published public automatically
  (public repo), so no visibility flip was needed.

  **PR 2 / §1 "architecture walls" = PR #158 (merged 2026-12-15)**: ADR-0005 rewritten to match the
  real repo (adds `services`/`utils`/`i18n`/`test-utils`, the `web-ui`/`scryfall` → `domain`
  exceptions), the dependency graph encoded as `no-restricted-imports` overrides per zone in
  `.oxlintrc.json` (a forbidden import fails `pnpm lint`), and `scripts/prove-walls.mjs`
  (`pnpm walls:prove`) proving all 21 walls refuse + every package has one.

  **PR 3 / §2 "generic guardrail tools"** (`chore/generic-tools`, in review): `pnpm lint` now runs
  `--type-aware` (tsgolint type-checked rules, 46 genuine source findings fixed, two over-strict
  rules tuned, test/story/route/script relaxations recorded); **Knip** (`pnpm knip`) for dead
  files/exports/duplicates (dependency check deferred — Knip can't resolve the apps' `.js`/NodeNext
  imports yet); **jscpd** (`pnpm dupes`) as a duplication ratchet frozen at 1.3 %; **size ratchets**
  (lines/function 222, lines/file 397, depth 4, params 4) as oxlint rules frozen at today's worst
  source value. Merged as PR #159.

  **PR 4 / §3 "effects"** (`chore/effects-rules`, in review): the first drift family of #143 — "the
  wrong tool". A **decision ladder** (`coding-rules.md` § Effects + `pitfalls/frontend.md`):
  HTML/CSS → derived value → event handler → an effect last, only to sync outside React. Effects
  must live in a named `use-*` hook, enforced by **`pnpm effects:ratchet`** (a script, not a lint
  rule: `no-restricted-imports` on `useEffect` also flags the pervasive `import * as React`; the
  script matches the call site and freezes the total at a budget of 4). The two `AppShell` cookie
  effects and the design-system CSS-var reader moved into `usePersistWhenHydrated` + `useTokenValue`
  (generic web-ui hooks, tested) — `apps/web` now has zero inline effects. `react/exhaustive-deps`
  turned on (code already passed). `type`≠`interface` left `coding-rules.md` (now
  `consistent-type-definitions`); `x && <El/>` and `var(--…)` stay prose (no oxlint rule). Like the
  other guardrail scripts, `effects:ratchet` reaches CI via `pnpm verify` in **PR 6**. Merged as PR
  #161.

  **PR 5 / §5 "references and stories"** — split by component kind (the issue allows it past the
  size limit), delivered in parts. **PR 5a** (merged as **#162**): docs foundation —
  `apps/docs/agents/references.md` (the decided code + component references, each with why it is the
  model — including the Zod schema/DTO reference; `AGENTS.md` routes new files to it) and **the
  story standard** in `testing.md` (`Playground` first, one story per state, a `play` per
  interaction asserting pointer+keyboard and the accessible result, focus/`Escape`/inert for
  overlays, phone width for responsive). **PR 5b** (merged as **#164**): the `play` functions of the
  five simple-interaction references — Tag, Button, Switch, ColorIdentity, ThemeControl — each
  driven by pointer **and** keyboard, asserting the accessible result (`aria-checked`, the `.dark`
  class, `role="img"` name, labelled dismiss). Added `storybook` as an `apps/web` devDependency so
  its stories can import `storybook/test`. **PR 5c** (`docs/story-play-overlay`, in review): the
  last three references — NumberField (label/keyboard-step/bounds/error via `aria-describedby`),
  Dialog (focus-in, inert background via `data-base-ui-inert`, `Escape` + close-button dismiss with
  focus return), ResponsiveMenu (desktop keyboard nav + `Escape` + focus return, **plus** the
  phone-width bottom sheet via a `viewport` parameter). Completes §5 — all eight component
  references are finished models. Two findings recorded: `Field` did not auto-wire
  `aria-describedby`, and a responsive component is tested at phone width by setting
  `parameters.viewport` (Vitest resizes the test browser; never import from Vitest in a story).
  (Codex built the reviewed `/cards` design reference, #163, then handed off; Claude Code now owns
  the production `/cards` page, #146.)

  **Follow-up (branch `feat/field-base-ui-wiring`, in review):** closed the first finding — `Field`
  / `FieldLabel` / `FieldDescription` / `FieldError` rebuilt on Base UI's `Field` primitive, so the
  label auto-associates and the control's `aria-describedby` auto-wires to the description/error (no
  `htmlFor` / `aria-describedby` at the call site). Validation stays with TanStack Form (`invalid` +
  `aria-invalid` from the caller; Base UI gets no `name`/`validate`). `FieldError` outside a `Field`
  stays a plain `role="alert"`; native `<input>`s still wire by hand. Auth routes + ThemeControl
  dropped `htmlFor`. (Merged as **#166**.)

  **PR 6 / §2+§4 "`pnpm verify` + `pnpm review`" (merged as #167):** one command equal to CI
  (`pnpm verify` chains format / lint / walls / effects ratchet / Knip / jscpd / typecheck / tests /
  Storybook); CI runs a single `Verify` job (branch protection's required checks moved from the five
  old job names to `Verify`). `pnpm review` (`scripts/review.mjs`, agent-agnostic) is the pre-PR
  diff check — refuses the certain (size, a new source file without a test, a new component without
  a story), lists the judgement calls. `drift-families.md` (the reviewers' grid) + cross-review
  wired into delivering / AGENTS / WORKFLOW. `.agents/` `.codex/` `.pnpm-store/` gitignored.

  **PR 7 / §5 "services on a real Postgres" (branch `chore/services-integration-postgres`, in review
  as #168):** `card-service`'s `$queryRaw` queries (full-text, trigram, array/JSON filters, the
  newest-print image join, pagination) now have integration tests (`*.integration.test.ts`) against
  a real Postgres — a dedicated CI job with a bare `postgres:17` container
  (`prisma migrate deploy` + the search-index SQL), `pnpm test:integration`, outside `pnpm verify`.
  Deterministic without a dedicated DB: each fixture row carries a made-up token queried only by its
  own test, cleanup deletes just those rows (no TRUNCATE); `integration-env.ts` guards the target to
  a local host. Mocked-Prisma unit tests stay for the branching logic. Merged as **#168**, with
  `Integration (services, real Postgres)` added to `main`'s required checks.

  **PR 8 / §6 "journey tests infrastructure" (branch `test/journey-tests-infra`, in review) — the
  last PR of #143.** A dedicated `apps/e2e` package (Playwright) drives a real browser against the
  **assembled stack**: the built web app + built API + a real Postgres **and** auth from the
  Supabase local stack (so a test signs in for real — the riskiest part, decided with Jérémie: the
  full local stack, for dev/CI parity). First smoke journey: sign in → dashboard → sign out. Its own
  **required** CI job (`supabase start`, build api+web, `pnpm e2e`), outside `pnpm verify` and the
  pre-commit hook; `pnpm e2e` runs it locally against `pnpm dev:app`. A Playwright global setup
  seeds (and first deletes) one test account, guarded to local hosts only (`e2e-env.ts`) — journeys
  never reach production. `apps/e2e` gets its own architecture-walls row: it imports nothing from
  the app, only `@decksmith/db` to seed. Trace/screenshots/report kept as artefacts on failure. The
  card fixture is deferred to the first browse journey (where it is used). Playwright cataloged with
  Storybook's so browsers never drift. **This completes #143.**

---

## Open Decisions (not yet ADR'd)

- Profile completion state: what happens when a user has no `username`/`displayName` yet? A redirect
  to an onboarding screen is needed but not yet specced.

> Dependency versions live in the individual `package.json` files — never duplicated here.

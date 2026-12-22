# Handoff to Claude: card inspection and foil materials

**Date:** 2026-12-22

## Status and workspace

Jérémie approved the visual direction and then the first product integration. The implementation is
in `/Users/jeremiedrazic/Dev/decksmith-foil`, branch `explore/card-3d-foil`,
[draft PR #170](https://github.com/JeremieDrazic/decksmith/pull/170). Do not merge or deploy:
Jérémie reviews every PR. The large-PR exception is labelled and justified. Check the latest
commit/status before editing; the initial lab commits were followed by product integration.

Read AGENTS.md and its linked rules, [ADR-0036](../../adr/0036-card-foil-lab.md),
[research](../../design/card-foil-lab.md), [project state](../project-state.md) and
[roadmap](../../roadmap.md). This is an approved parallel scope outside Build a deck, not permission
to chain the remaining collection/deck features.

## Delivered surfaces

- `/lab/foil`: isolated five-material comparison on two attributed local reference images; free
  presets remain available here for visual development.
- `/cards/$oracleId`: selected-print details, inline static/interactive card, printing and finish
  selection, front/back image support and manual view controls. The existing card list links here.
- `/settings`: account-wide automatic activation and drag/hover preferences; accessible from the
  account menu and card details. Default is manual activation and drag.
- `CardInspection`: reusable, explicit overlay for future collection/deck detail contexts, tested
  for opening, focus return and renderer teardown. Those product screens are not built here.

## Code and boundaries

- `apps/web/src/components/cards/`: product viewer, overlay, preferences UI and stories.
- `apps/web/src/components/foil-lab/`: shared scene/viewport/shader, lab controls, reducer,
  reference assets and the owned-texture hook. Product callers supply a real reference override;
  they never apply the lab's per-image window rectangles to arbitrary cards.
- `packages/domain/src/get-card-finishes/`: pure printing-specific availability/material resolver,
  exposed to web only through web-ui. No UI heuristic based on card/set names or oracle ID.
- `packages/query`: card-detail query and preference mutation; confirmed saves update the shared
  user-preference cache. Web reaches backend data only through the API.
- `packages/schema`: viewer preference contract and nullable print `promoTypes` DTO.
- Provider raw `promo_types` → normalizer → worker upsert → Prisma JSON → card response mapper.
- Preferences reuse existing authenticated, ownership-guarded GET/PATCH endpoints and shallow JSON
  merge service. Optional update fields have no defaults, avoiding Zod4 partial/default injection.
- API CORS now includes PATCH, required for browser preference updates. Card-price mapping adapts
  legacy Scryfall keys to the current camelCase DTO; real cards previously failed serialization.

Three.js + React Three Fiber and development-only Three types are installed; no Drei or other
integration library was added. The pnpm type-peer extension/catalog override and exact release-age
exception are explained in ADR-0036; do not remove them as unexplained boilerplate.

## Lazy loading and lifetime

The scene is React.lazy-loaded only when an interactive view is mounted. Automatic means first
card-detail use after opting in; grids/settings stay static. Loaded engine code can be reused by
subsequent cards. R3F uses demand rendering and capped DPR, with no idle animation. Do not introduce
hover prefetch or canvas-per-thumbnail behavior.

`useCardTexture` owns per-viewer textures and cleans successful, pending, failed and late-completing
loads. It replaces useLoader's global cache; one justified lifecycle effect raises the ratchet from
four to five. Tests cover early close/error; a two-viewer story proves closing one leaves the other
usable. Context-loss listeners are detached via callback-ref cleanup before normal canvas disposal.
If the high-resolution texture fails, the normal static image remains available.

## Finish and mask limits

Available finishes belong to the selected printing. `promoTypes: null` means not yet synced; `[]` is
known metadata. Existing rows get categories during the next normal sync, not through an unsafe
migration guess. Unknown flags, ambiguous combinations and unsupported special materials stay
labelled/static. Nonfoil/etched are direct; known ordinary, surge and galaxy foils have renderers.
Do not add a separate traditional choice to a surge-only foil printing.

Jérémie rejected the initial milky/rainbow-overlay traditional effect and undersized art window. He
approved the revised directional, ink-preserving material as much better. Keep that baseline. The
two lab windows are source-pixel layout bounds with centered antialiasing, not physical foil masks.
General product cards currently simulate the whole surface; no universal selective-mask dataset was
found. Unsupported materials must not silently borrow a different shader.

## Preferences and accessibility

Persisted JSON is `{ automatic: false, interaction: 'drag' }` by default. Updates shallow-merge and
only change confirmed cache state; a failed save leaves the prior selection with an error. Drag is
default; hover is bounded and only enabled for fine pointers with hover support. Reduced motion
suppresses automatic hover tilt. Touch retains scrolling and manual buttons; keyboard controls
remain available. Do not store an account-wide preference in collection JSON or only localStorage.

The printing picker uses shared Field/Select. Checkbox help lives inside its Field, and movement
help has an explicit group description. Product viewport messages are translated EN/FR. Overlay
stories prove focus entry, Escape dismissal, focus return and unmounting. Browser preference saves
must be tested as asynchronous confirmation, not Playwright's immediate check-state assumption.

## Database and operation

Migration `20261222130000_card_viewer_metadata` adds JSONB `card_viewer` with a safe default and
nullable `promo_types`. db-reviewer passed before generation. It was applied only to the explicit
local Postgres at 127.0.0.1:54322. Production migration runs through deploy after merge; no manual
production access has occurred. Two real local references (M11 146 and UNF 286) were refreshed
through the normalizer/upsert for visual checks; the remaining existing rows await normal sync.

Do not copy an unchecked root `.env` into a worktree. Local checks used explicit database targets
and the running Supabase local stack's own configuration, without exposing keys. Standard startup
uses the local configuration described in deployment/database.md. Isolated validation used web 3102
and API 3104 so other worktrees' servers were not replaced.

## Validation and review

- `pnpm verify` covers all workspace unit/type/lint/walls/effects/Knip/duplication checks and 352
  browser stories across 69 files.
- `pnpm test:integration` now includes the services suite and the worker's real metadata upsert.
  Both use guarded local targets; CI's existing integration job invokes the root command.
- `pnpm e2e` includes auth smoke and a card-viewer journey: no initial scene request, manual
  activation, persisted automatic/hover preferences across reload, per-print finishes and static
  unsupported fallback. `E2E_WEB_PORT` and build-time `VITE_API_URL` select isolated local servers.
- Chromium inspection includes real Inferno Titan data, desktop/mobile settings and error-free UI.
  Earlier lab checks covered mask-edge pixels, nonfoil equivalence at zero strength, reduced GPU
  work and context-loss fallback. Production bundle/network checks are reported in the PR.
- Production SSR uses a single external React runtime (ADR-0027 evolution); the card journey asserts
  no browser page errors, including with the pruned production dependency tree outside the monorepo.
- Frontend, domain, API, DB, UI and accessibility reviews have run; corrected findings include
  inherited-object metadata keys, defaulted PATCH fields, disconnected labels and texture lifetime.

Future work should be a separately scoped PR after Jérémie's review: broader materials, sourced
selective masks or actual collection/deck entry points. Do not silently add those to this change.

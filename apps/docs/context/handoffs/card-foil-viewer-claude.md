# Handoff to Claude: card foil viewer

**Date:** 2026-12-22

## Read first

Read `AGENTS.md`, the working-mode/architecture/coding/testing/design rules it links, and:

- [ADR-0036](../../adr/0036-card-foil-lab.md): current spike decisions plus the next integration
  requirements and proposals. It is not an accepted production architecture decision yet.
- [Research and lab limits](../../design/card-foil-lab.md).
- [Collection viewer spec](../../specs/collection.md#3d-card-viewer),
  [card details](../../specs/card-details.md), [preferences](../../specs/user-preferences.md). The
  legacy specs include stale `is_foil` / `image_uris` examples: verify against current schemas.
- [Current project state](../project-state.md) and [roadmap](../../roadmap.md): this is a parallel
  exploration outside the current Build a deck milestone, not permission to chain product features.

## Workspace and review

- Worktree: `/Users/jeremiedrazic/Dev/decksmith-foil`.
- Branch: `explore/card-3d-foil`; base `main`.
- [PR #170](https://github.com/JeremieDrazic/decksmith/pull/170) is a draft with `large-pr` and a
  size justification. Do not merge or deploy. Jérémie reviews every PR.
- Code at the time of this handoff: `0860ac7` (visual corrections), after `1080999` (initial spike).
  Documentation may follow these commits. Check the actual branch before editing.
- No database or API changes have been made. No production database access is needed.

## What exists

`apps/web/src/components/foil-lab/` contains the isolated lab, controls, viewport/fallback, scene,
shader, reducer, image-window conversion and two local attributed reference JPEGs.
`apps/web/src/routes/lab/foil.tsx` provides `/lab/foil`, without sign-in or an API.

```sh
pnpm install
pnpm exec turbo build --filter=@decksmith/web^...
pnpm --filter @decksmith/web exec vite --port 3102 --strictPort
```

Nonfoil, traditional, etched, surge and galaxy are simulated on either reference image. This is
intentionally free material comparison, not a claim that all those printings exist. The scene is
React.lazy-loaded from `FoilViewport`; R3F Canvas uses `frameloop="demand"`, capped DPR and no
automatic motion. The renderer is not exported through a shared UI barrel. Error boundaries, shader
failure and WebGL context loss return to the static reference. Desktop drag and native ranges
control the view; mobile currently uses ranges so vertical page scrolling remains available.

Three.js + React Three Fiber and development-only Three types are installed; no Drei. Strict pnpm
needs the documented type-peer package extension and catalog React type override. Do not remove
those as unexplained boilerplate; ADR-0036 explains the resolution issue.

## Visual feedback that matters

Jérémie found the initial traditional foil unrealistic and its artwork mask too small. The revised
traditional shader uses tangent-space, angle-dependent spectral modulation of ink, preserving blacks
with a tighter clear-coat highlight. It avoids the initial broad additive white/UV-rainbow wash.
Jérémie said this revision was “beaucoup beaucoup mieux”. Keep that as the visual baseline; it is
approval of the direction, not a claim of measured optical fidelity.

Artwork/text windows now come from each reference image's pixel bounds. `imageRectToUv` flips Y and
preserves rectangle edges; shader feathering straddles the boundary instead of insetting it. Inferno
Titan's entire art panel and Breeding Pool's wider borderless art are covered. These rectangles
describe image layout, not actual selective foil coverage. They are not universal masks for
arbitrary printings, layouts or double-faced cards.

## Jérémie's requested next topics

1. An ADR and a Claude handoff.
2. Lazy-load this aesthetic feature to avoid inflating normal page loads.
3. Offer only foil treatments actually available for the selected printing.
4. Decide where the product exposes 3D inspection; the lab is not the final product surface.
5. Consider a settings preference for hover versus drag movement.

ADR-0036 now distinguishes those requirements from proposed solutions. The suggested first product
entry point is an explicit action in selected-print card details, later reused by collection/deck
details, while grids and lists stay static. Drag is the suggested default; bounded hover tilt is an
optional fine-pointer mode. Those screen/default/persistence decisions still belong to Jérémie. Do
not implement all the surrounding screens or a database preference before agreeing the next small
scope with him.

## Important gaps and integration traps

- `CardPrint.finishes` is available in Prisma and the response DTO. `promo_types` for special foils
  is not in the Scryfall ingestion schema or persisted DTOs yet. A name/set/oracle-level heuristic
  must not substitute for printing-specific availability. Special treatments can have different
  printing records. Define/test a normalized contract before integrating special finishes.
- Finish availability and renderer support are different. Do not offer every lab preset or silently
  relabel an unimplemented foil as another real treatment. Keep a labelled static fallback.
- The current `UserPreferences` Prisma model/DTO has no hover/drag preference. Persistence, default
  and settings placement are open. Do not put an app-wide preference in collection-specific JSON.
- Lazy code loading is already present, but future embedding must gate mounting on explicit open. No
  hover prefetch; no canvas per thumbnail; one active viewer; release it on close. Test actual
  network requests and contexts, not just the presence of `lazy()` in source.
- A prior production build has a separate ~244 kB gzip engine chunk and no Three/R3F modules in the
  entry's static dependency graph. Re-measure after integration; do not promise a fixed byte count.
- Preserve keyboard controls, focus management for the eventual overlay, touch page scrolling and
  reduced-motion behavior. Hover preference must not force automatic motion on every card.

## Validation and review already completed

`pnpm verify` passed after visual corrections: 36 web unit tests, 334 Storybook tests across 66
files, plus the remaining workspace checks. `pnpm review --allow-large` passed; the exception is
labelled and justified in PR #170. The initial production web build also passed.

Chromium checks proved distinct material images, real native range keyboard stepping, mouse drag,
light/dark themes, no horizontal overflow at 390 px, and actual context-loss fallback. Four pixel
probes just inside Inferno Titan's art edges were white in mask mode; probes outside were dark.
Traditional foil at zero strength matched nonfoil exactly, and moving light changed the image. No
page errors occurred. The pixel/visual probes were development checks, not committed screenshot
baselines. The committed unit tests cover pixel-to-UV conversion; material/mask stories verify
successful shader rendering.

Frontend, UI and accessibility reviews passed after fixing an ignored Checkbox label and boundary
failure leaving the parent loading. Pitfalls and drift-family entries record both. After the
traditional/mask correction, frontend and UI re-review also passed. Future integration still needs
its own tests and the project's required cross-review.

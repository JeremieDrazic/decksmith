# ADR-0036: On-demand card inspection and foil materials

**Last Updated:** 2026-12-22

**Status:** Active — direction approved by Jérémie; implementation awaits PR review and merge

**Context:** Decksmith

## Context

Jérémie requested a new worktree to explore 3D Magic cards and foil materials. After reviewing the
lab and the improved traditional finish/artwork masks, he approved product integration: inline
inspection in card details, optional automatic activation, hover versus drag preferences and only
the finishes available for the selected printing. This approved parallel scope does not reorder the
Build a deck milestone. PR #170 remains subject to his code review; no merge or deploy is implied.

## Decision

### Surfaces and loading

Use Three.js and React Three Fiber, without Drei. Keep the rendering implementation in `apps/web`.
The large image in `/cards/$oracleId` becomes interactive in place. Default activation is manual;
`/settings` lets the user enable automatic activation on card details. The account menu and card
detail link expose those settings. Normal card lists/grids remain static and link to details.

`CardViewer` offers only the selected printing's finishes. `CardInspection` reuses it in an explicit
overlay, ready for collection/deck contexts when those screens exist. This work does not build
collection/deck management itself. Closing the overlay unmounts its renderer.

The WebGL scene is imported dynamically only when interactive rendering is needed. Changing card
pages can reuse the loaded code; it does not retain prior canvas instances or textures. No renderer
prefetch on hover and no canvas per thumbnail. The canvas draws on demand with capped pixel ratio
and no continuous idle animation. Static imagery is retained while loading and after renderer,
texture or context failure; a failed high-resolution texture falls back to the normal image.

### Printing-specific materials

`CardPrint.finishes` defines available finishes. A new nullable `CardPrint.promoTypes` JSON field
preserves Scryfall's printing-level treatment categories through the raw schema, normalizer, worker
upsert and API DTO. SQL NULL means not yet synced; `[]` means known metadata with no category.
Existing rows are not guessed or rewritten as ordinary foils: the next normal sync fills them.

A pure `getCardFinishes` resolver lives in domain and reaches the client through web-ui, in line
with ADR-0005. Nonfoil/etched are recognized directly; a known ordinary foil becomes traditional.
Supported special foils are surge and galaxy. Textured and other recognized but unimplemented
materials remain labelled with a static fallback. Unsynced, unknown or ambiguous metadata also stays
static. Unknown category tags conservatively disable the foil renderer. Known-marker lookups use own
properties, so inherited property names cannot become treatments.

Never borrow availability across oracle-related prints. Changing printing resets its viewer state;
changing finish can only choose among that printing's options. A data-supported finish and an
implemented shader are separate facts. The free comparison lab still offers all five presets and is
intentionally separate from these product restrictions.

### Masks and optical limits

The traditional material uses card-anchored, angle-dependent spectral modulation of printed ink, a
directional reflection band and a tight clear-coat highlight. It preserves blacks rather than adding
a broad white/UV-rainbow wash. This is an artistic approximation, not measured optics.

The two lab references have artwork/text rectangles in source-image pixels. A tested conversion
flips Y into shader UV space; antialiasing straddles the specified edge instead of shrinking the
window. Those rectangles are never reused on arbitrary product printings. General cards currently
use a labelled whole-surface simulation. No public per-print reflective/normal-mask catalog was
found; a static scan cannot reliably recover physical selective foil coverage.

### Account preferences and interaction

Persist dedicated `UserPreferences.cardViewer` JSON through the existing ownership-guarded API:

```json
{ "automatic": false, "interaction": "drag" }
```

Defaults apply to creation/full preferences. PATCH has non-defaulted optional fields: changing
movement must not switch off automatic activation, and vice versa. The service shallow-merges the
viewer object; the query cache updates after the server confirms the save. Errors leave the last
confirmed preference visible with an error message. The CORS configuration explicitly includes
PATCH, which the browser needs for these existing preference endpoints.

Drag is the default. Optional hover tilt is bounded and enabled only for fine pointers that support
hover. Reduced-motion preferences suppress automatic hover tilt; touch retains page scrolling and
manual view controls. Both modes retain keyboard-operable view buttons. Account-wide behavior is not
hidden in collection-specific JSON or stored only in localStorage.

### Resource lifetime and dependencies

`useCardTexture` owns image/GPU resources per mounted viewer, including early closure, errors and
late load callbacks. It replaces the lab's global Suspense texture cache. Its deliberate effect
raises the effect budget from four to five: asynchronous external resources require lifecycle
acquisition/cleanup, which CSS, derived values and pointer handlers cannot provide. Tests cover
successful loading, closure before completion and failure. Context-loss listeners have callback-ref
cleanup so ordinary disposal does not announce a failure after closing.

Strict pnpm resolution needs R3F's undeclared React/Three type peers supplied by a package extension
and a shared catalog React type identity. The package manager recorded an exact release-age
exception for development-only `@types/three@0.188.0`, not a broad exemption. No additional external
dependency is added for integration.

## Trade-offs

- A single isolated, optional engine download adds rendering dependencies without charging normal
  lists/settings for the scene. The lab build measured approximately 244 kB gzip for the separate
  engine chunk; remeasure rather than treating that as a permanent budget.
- Conservative metadata handling can leave a real foil static until synchronization or explicit
  renderer support. This is preferable to showing a treatment the printing does not have.
- Whole-surface simulations generalize safely as approximations; selective, frame-specific foil
  reproduction needs additional sourced masks and calibration.
- Settings/card details are a small first product slice, not the full collection/deck/spec feature.

CSS overlays were considered for cheap hover decoration but do not provide the material/light
comparison sought here. Raw WebGL and direct imperative Three.js add lifecycle/plumbing work; R3F
fits the existing React app. WebGPU is unnecessary for one card.

## Validation

- `pnpm verify`: unit, typing, architecture/effect budgets, lint, formatting, dead code, duplication
  and browser stories. Stories exercise activation, print changes, unsupported/missing states,
  texture failure, independent resources, accessible settings and overlay focus/closing.
- `pnpm test:integration`: services and worker tests on explicitly local Postgres; the worker's real
  upsert proves metadata survives insertion and update. The committed migration is additive.
- A journey on the real local stack proves no renderer request before activation, manual/automatic
  use, saved hover settings across reload, selected-print finishes and unsupported-material
  fallback.
- Real synced card details exposed old snake_case price data incompatible with the camelCase DTO.
  The API mapper now adapts both stored representations and supplies null for absent prices;
  unit/HTTP regressions cover this necessary compatibility fix.

## Evolution History

### 2026-12-22: Lab and visual review

- Five-preset isolated exploration approved; traditional finish and artwork-window boundaries
  revised following Jérémie's visual feedback.

### 2026-12-22: Approved product integration

- Inline card details, preference-driven automatic activation, drag/hover settings, printing-aware
  finish availability and a reusable inspection overlay approved and implemented in PR #170.
- Nullable treatment metadata and dedicated account preferences added with a committed migration.
- Resource, PATCH-default and browser CORS issues caught by review and real journeys were fixed.

## References

- [Research and lab](../design/card-foil-lab.md)
- [Claude handoff](../context/handoffs/card-foil-viewer-claude.md)
- [Collection viewer spec](../specs/collection.md#3d-card-viewer)
- [R3F Canvas](https://r3f.docs.pmnd.rs/api/canvas)
- [Three.js WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html)
- [Scryfall fields](https://github.com/scryfall/api-types/blob/main/src/objects/Card/CardFields.ts)

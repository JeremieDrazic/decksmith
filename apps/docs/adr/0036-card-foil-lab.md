# ADR-0036: WebGL card and foil exploration

**Last Updated:** 2026-12-22

**Status:** Proposed — implementation spike approved by Jérémie; production adoption pending review

**Context:** Decksmith

## Context

Jérémie requested an isolated exploration of a manipulable 3D Magic card and its foil treatments.
The viewer remains outside the current Build a deck milestone. The collection specification's viewer
is a starting point, not the scope of this spike.

## Current Decision

Use Three.js and React Three Fiber in a standalone `/lab/foil` route in `apps/web`. Jérémie approved
the WebGL lab proposal in conversation. Add `three`, `@react-three/fiber`, and development-only
`@types/three`; do not add Drei. Load the renderer lazily and render on demand. Keep all
experimental rendering code in the web app until the approach has been reviewed.

The first comparison has nonfoil, traditional, etched, surge, and galaxy presets. Apply them to the
same reference image with identical angle, light, and strength controls. Presets simulate a
material; they do not assert that a reference printing exists in every selected finish.

Use procedural full-surface or frame masks initially. These are explicitly approximate, never
presented as publisher-supplied masks. No database or Scryfall ingestion changes are required.

## Rationale

React Three Fiber owns the WebGL canvas and GPU resource lifecycle, while React owns the controls.
Custom shaders distinguish optical patterns and respond to light and orientation rather than time.
Demand rendering avoids continuous GPU work and unrequested motion. Static card imagery remains
available if WebGL or the texture fails. The lab works without authentication or a running API.

## Trade-offs

**Benefits:** isolated experiment, immediate visual comparison, no new server contracts.

**Costs:** rendering dependencies and custom shader maintenance; visual judgement remains necessary
in addition to browser interaction and shader compilation tests.

**Risks:** public Scryfall card fields include finish metadata and images but no per-pixel foil mask
or surface normals. Generic masks cannot reproduce selective foiling within an illustration. A scan
cannot determine physical reflectance reliably. WebGL support and image loading can fail.

CSS transforms and blend overlays were considered: useful for inexpensive hover effects, but they do
not provide the light/material model this experiment evaluates. Raw WebGL was rejected for the
manual resource and shader plumbing; direct Three.js adds imperative lifecycle work without a
benefit for this React-controlled scene. WebGPU is unnecessary for a single card.

Strict pnpm resolution needs an explicit package extension for R3F's undeclared React/Three type
peers. All React type references are pinned to the existing catalog identity so the JSX augmentation
and application agree. pnpm recorded an exact release-age exception for the new development-only
`@types/three@0.188.0`; there is no broad policy exemption.

## Product integration requirements and proposal

The following requirements were raised by Jérémie after approving the visual direction on
2026-12-22. They describe the next integration, not features already delivered by this spike.
Production adoption still awaits his review.

### Required constraints

- Keep the rendering engine out of initial route/application bundles. Load it only when the user
  explicitly opens the viewer; no renderer prefetch on card/link hover. Mount at most one active
  viewer, render on demand, and release the canvas when it closes. Static card images remain the
  normal representation for grids and lists.
- Product card displays must offer only the finishes supported by the selected printing, not all
  finishes of the oracle card and not all five lab presets. If the selected print changes, the
  selected finish must remain valid or be reset visibly to a supported finish.
- Keep the free-comparison lab concept separate from the constrained product viewer. Do not copy its
  arbitrary-material selector into production card displays.
- Document which screens invoke the viewer and the interaction preference before integration.

### Proposed entry points — awaiting Jérémie's decision

Start with an explicit **Inspect in 3D** action beside the selected print's large image in card
details. Reuse the same overlay later from collection and deck-card details. Keep search grids, deck
rows, autocomplete and thumbnails as images with an optional action opening that one viewer. Do not
replace every card image with a canvas or make incidental hover trigger a download.

The first integration should target one decided entry point, not build the remaining collection,
deck and settings screens as prerequisites. The current Build a deck milestone is not reordered by
this proposal.

### Finish metadata and rendering

Existing Prisma/DTO `CardPrint.finishes` supports ordinary finish availability. Special foil
metadata such as Scryfall `promo_types` is not currently ingested. A later change must define and
test its normalization through provider → persistence → DTO → viewer; UI components must not guess
treatments from names, set names or an oracle ID. Some special treatments live on separate printing
records; never merge their availability across prints.

Separate **a finish that exists** from **a finish with a supported renderer**. Missing metadata or
an unimplemented material must not become an invented traditional/special-foil option. Show the
known finish accurately and retain a labelled static fallback when its specific material cannot be
rendered faithfully. Prototype window rectangles only apply to the two bundled references; a
production viewer needs a deliberate mask strategy for other layouts and faces.

### Interaction preference — proposed, not implemented

Offer drag versus hover tilt as a user preference. Recommend drag as the default in the explicit
viewer: it is intentional, stable while reading, and compatible with zoom. Hover mode should be a
bounded tilt on fine pointers with hover support, never full orbit rotation and never a download
trigger. Touch uses an explicit supported gesture or controls rather than hover. Both modes retain
keyboard controls. Reduced-motion preferences suppress automatic hover tilt; manual controls remain.

The current `UserPreferences` Prisma model and DTO have no viewer interaction field. Decide
persistence and settings placement before adding one; do not hide it in collection-specific JSON or
implement browser-only persistence that disagrees with SSR/account preferences.

### Evidence and acceptance criteria

The existing production build separates the approximately 244 kB gzip renderer chunk from the
initial entry's static dependency graph (zero Three.js/R3F source modules in that graph). This
measurement is from the spike build and is not a permanent size guarantee. The production
integration must also prove the network boundary: no renderer download, viewer-only texture
request/upload, or WebGL context before opening (existing static card image requests remain
expected); one viewer after opening; no background drawing or retained canvas after closing.

Tests must cover print changes, nonfoil-only/foil/etched/special-finish availability, unsupported
material fallback, pointer and keyboard opening/closing, focus return, reduced motion and touch.
Bundle/network checks accompany visual regression checks; a dynamic import alone does not prove that
all callers defer mounting.

## Evolution History

### 2026-12-22: Initial proposal

- Isolated five-preset lab approved; broader collection integration and production adoption
  deferred.

### 2026-12-22: Visual review adjustment

- Traditional foil uses directional tangent-space spectral response and ink-preserving modulation.
- Generic mask shapes now follow each reference image's pixel bounds; this does not assert real foil
  coverage. Centered edge antialiasing replaces the inward feather that cropped artwork.

### 2026-12-22: Product-integration discussion

- Jérémie requested an ADR, Claude handoff, lazy loading, printing-specific finish availability,
  entry-point decisions and a possible hover/drag setting.
- Requirements and proposed integration are recorded above. Screen choices, preference defaults and
  production implementation remain proposals, not approved scope.

## References

- [Collection viewer specification](../specs/collection.md#3d-card-viewer)
- [Research and lab limits](../design/card-foil-lab.md)
- [React Three Fiber Canvas](https://r3f.docs.pmnd.rs/api/canvas)
- [Three.js WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html)
- [Scryfall public card fields](https://github.com/scryfall/api-types/blob/main/src/objects/Card/CardFields.ts)

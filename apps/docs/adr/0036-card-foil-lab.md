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

## Evolution History

### 2026-12-22: Initial proposal

- Isolated five-preset lab approved; broader collection integration and production adoption
  deferred.

### 2026-12-22: Visual review adjustment

- Traditional foil uses directional tangent-space spectral response and ink-preserving modulation.
- Generic mask shapes now follow each reference image's pixel bounds; this does not assert real foil
  coverage. Centered edge antialiasing replaces the inward feather that cropped artwork.

## References

- [Collection viewer specification](../specs/collection.md#3d-card-viewer)
- [Research and lab limits](../design/card-foil-lab.md)
- [React Three Fiber Canvas](https://r3f.docs.pmnd.rs/api/canvas)
- [Three.js WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html)
- [Scryfall public card fields](https://github.com/scryfall/api-types/blob/main/src/objects/Card/CardFields.ts)

# ADR-0034: Loading Feedback, Skeletons, and Mana Motion Language

**Last Updated:** 2026-12-11  
**Status:** Active  
**Context:** Decksmith

---

## Context

Loading feedback must distinguish missing content from an operation in progress. Decksmith needs
recognizable indicators without replacing useful content, implying unmeasured progress, or delaying
completion to accommodate an animation.

The design system now implements the W → U → B → R → G flipbook, Sigil, and Forge in the
loading-feedback branch. The external handoff informed the initial exploration; this ADR records the
retained design and repository implementation. It does not prescribe integration into screens whose
content or workflows are not ready.

The design-system scope is accepted and implemented. Future scanner, PDF, import, and analysis
workflows are outside its implementation scope.

## Current Decision

### Choose feedback from the actual wait

| Situation                                                  | Feedback                                                 | Owner                       |
| ---------------------------------------------------------- | -------------------------------------------------------- | --------------------------- |
| Initial content fetch with a known layout                  | `Skeleton` matching the actual content structure         | Consuming feature           |
| Background refetch with usable results                     | Retain those results; optional discreet inline indicator | Consuming feature           |
| Button action or compact indeterminate wait                | `Spinner`                                                | Control or consuming region |
| Workspace/deck initialization without content to prefigure | `ManaLoader variant="sigil"`                             | Consuming region            |
| Future print preparation or card recognition               | `ManaLoader variant="forge"`, when the operation exists  | Future consuming feature    |

A page is not, by itself, a reason to use a large loader. Use a list skeleton for a list, a grid
skeleton for a grid, and keep feature-specific skeleton compositions in `apps/web`. Do not replace
available results with a skeleton or an ornamental loader during a background refetch.

No generic `PageLoader` component or shared loading-presence controller is planned for v1. A future
integration must establish its actual pending state and layout before selecting feedback. Scanner,
print, import, and analysis capabilities are not implied by the existence of a visual primitive.

### Public API and ownership

`Spinner` is the canonical bare mana flipbook, replacing the former Lucide spinner by default. There
is no opt-in flag and no parallel legacy spinner. Existing controls consume this primitive.

`ManaLoader` is the public decorative composition API:

```tsx
<ManaLoader variant="sigil" size="md" playing />
<ManaLoader variant="forge" size="sm" />
```

| Prop      | Values           | Default | Meaning                                                                              |
| --------- | ---------------- | ------- | ------------------------------------------------------------------------------------ |
| `variant` | `sigil`, `forge` | `sigil` | Selects the decorative composition                                                   |
| `size`    | `sm`, `md`, `lg` | `md`    | Selects the stage dimensions below                                                   |
| `playing` | boolean          | `true`  | Allows motion; does not control mounting or indicate whether an operation is pending |

| Size | Stage       | Intended use                   |
| ---- | ----------- | ------------------------------ |
| `sm` | 96 × 96px   | Compact contextual composition |
| `md` | 144 × 144px | Default composition            |
| `lg` | 224 × 224px | Spacious loading region        |

Sizes describe the complete decorative stage, not the glyph or card frame. Each composition owns its
glyph dimensions. At the compact size, Forge's small signature is decorative rather than essential
readable content. `Spinner` retains its existing compact size API and parent-fill mode; controls
derive its size from their own size variant.

Sigil and Forge remain internal to `packages/web-ui/src/mtg/ManaLoader`. Only `ManaLoader` and
`ManaLoaderProps` are exported from that folder and through `@decksmith/web-ui`. The related visual
props live in `mana-loader.types.ts`, and stage sizes in the colocated `mana-loader-size-map.ts`.

Both `Spinner` and `ManaLoader` are decorative and hidden from assistive technology. They do not
fetch, infer pending state, translate text, block interactions, or create a live region. They mount
without a built-in appearance delay and unmount without a minimum duration or exit hold.

The consuming region owns:

- The actual pending state, mounting, content visibility, and any interaction blocking.
- Visible operation text and a suitable status announcement, without announcing each animation
  frame.
- `aria-busy` on the affected region or control, errors, empty states, retries, and completion.
- Translation through the app's EN/FR i18n keys; presentational primitives do not own operation
  copy.
- Measured progress, when available. Do not derive percentages from elapsed time or animation
  frames.

### Retained visual language and motion

All glyphs reuse `ManaIcon`. The central glyph uses the theme accent; MTG color tokens are reserved
for Sigil's five mana markers. Theme changes continue to use the existing semantic tokens.

| Element              | Timing                             | Behavior                                                                                |
| -------------------- | ---------------------------------- | --------------------------------------------------------------------------------------- |
| Mana glyph           | 120ms per frame; 600ms WUBRG cycle | Instantaneous replacement; no morph, fade, scale, or rotation                           |
| Sigil outer ornament | 16s per revolution                 | Linear rotation                                                                         |
| Sigil inner ornament | 24s per revolution                 | Linear rotation in the opposite direction                                               |
| Sigil active marker  | Same 120ms cadence as the glyph    | Opaque WUBRG points on the circular track; size and border distinguish the active point |
| Forge scan           | 2s per traversal; 4s return cycle  | Linear back-and-forth motion, with no dwell at the endpoints                            |

Sigil's marker centers lie on its outer circular track at equal angles. Forge retains its narrow
amber card frame, offset rounded brackets, footer signature, and central glyph halo. Its scan pairs
a sharp line with a wider blurred stroke, moving together as one group. Each Forge instance uses a
unique SVG filter ID so multiple instances do not interfere.

CSS handles glyph visibility and decorative motion. Five glyph SVGs stay mounted; discrete keyframes
select the visible frame. Sigil's active markers use the same timeline. React does not render once
per frame, and no animation dependency or JavaScript animation timer is introduced.

Shared durations live in `packages/tokens/src/web/motion.css`, including
`--duration-loading-mana-frame` and the Sigil/Forge motion durations. Keyframes, geometry, and
composition-specific CSS remain colocated with their components, following ADR-0019. Tokens used by
separately imported component CSS are emitted through the targeted `@theme static` block.

`playing={false}` or a hidden document pauses glyphs and ornaments at their current position;
resuming continues the animation. The shared `useDocumentVisibility` hook uses an SSR-safe external
store subscription, returning the same snapshot on the server and during initial hydration before
reading browser visibility. Offscreen observation is not part of v1.

Under `prefers-reduced-motion: reduce`, CSS stops glyph cycling and ornament motion. A static W
remains visible, Sigil's W marker is active, and Forge's scan, including its glow, is hidden. The
components do not restart a JavaScript loop when the preference changes.

### Button loading timeline

`Button` and `IconButton` use `isLoading` as their sole React state input. They own the following
timing policy; it is not built into `Spinner` or `ManaLoader`.

1. On `isLoading=true`, immediately expose `aria-busy` and `aria-disabled` and prevent pointer and
   keyboard activation, including implicit form submission through the loading control. Keep the
   control focusable unless the caller explicitly disables it. An optional localized `loadingLabel`
   supplies the accessible name; otherwise preserve the original accessible name.
2. For the first 160ms, retain the visible label/icons and their layout. If loading finishes within
   that delay, the indicator never becomes visible.
3. After 160ms, hide the label/icons through opacity without changing layout and fade the indicator
   in over 200ms. The delay and entrance use existing motion tokens and colocated button CSS.
4. On `isLoading=false`, immediately remove the indicator, restore label/icons, clear the loading
   semantics, and release activation blocking. There is no minimum visible duration or blocking
   exit, even if the entrance is still running. Explicit caller-provided disabled state still
   applies.

CSS owns the appearance delay; do not add a React state, effect, or JavaScript timer for it. A new
loading operation starts a fresh appearance cycle. Under reduced motion, keep the 160ms anti-flash
delay but remove the animated fade. These timings do not establish a generic page-loading policy.

### Implementation scope and future integration

Implemented in the loading-feedback branch:

- The CSS WUBRG `Spinner`, replacing the previous Lucide implementation.
- Public `ManaLoader`, internal Sigil/Forge, their three stage sizes, and their Storybook stories.
- Shared motion tokens and the document-visibility hook with SSR/hydration coverage.
- `Button` and `IconButton` integration with delayed appearance and immediate completion.

`Skeleton` already exists. No new page-specific skeleton, loading screen, scanner, background-job
workflow, progress bar, presence hook, or generic page-loader component is delivered by this work.
No production screen is changed solely to showcase an ornamental composition.

When a consuming feature is ready, its integration must:

1. Select the indicator or skeleton from the actual content and pending state, following the table
   above. Preserve stale results when they remain useful.
2. Provide localized status and accessible region semantics without announcing decorative frames.
3. Keep operation lifecycle and progress ownership in the feature/query/service layer. Queued,
   running, failed, retry, and complete are operation states, not animation phases.
4. Define any contextual appearance behavior against that real flow. The handoff's proposed minimum
   visibility and delayed removal lifecycle is not an adopted v1 requirement.
5. Verify the resulting layout, keyboard behavior, and announcements before shipping the
   integration.

### Verification

Component stories cover variant selection, stage sizes, pause, CSS frame boundaries, marker
synchronization, scan bounds, and multiple Forge instances. Storybook browser tests include a11y
checks. Inspect actual rendering in both themes and at compact sizes; toolbar theme switching
replaces duplicate light/dark stories.

Button coverage includes stable dimensions, accessible names, rapid toggles, cancellation before
160ms, immediate completion, pointer/keyboard activation, and native form behavior. The visibility
hook has colocated tests for cleanup, StrictMode, and SSR/hydration.

The repository lint, formatting, typecheck, unit tests, and complete Storybook browser suite passed
for this implementation. Component coverage does not claim that future screen or job integrations
have been tested.

## Rationale

Skeletons preserve expected structure, retained data preserves context, and contextual indicators
identify operations. Keeping these choices in the consuming feature avoids treating every request as
a reason to replace a page with a loader.

A decorative API stays independent of routing, query lifecycles, translations, and job contracts.
CSS expresses the frame sequence and motion without recurring React renders. Button loading stays an
explicit prop with deterministic, immediately reversible behavior.

## Trade-offs

**Benefits:** Recognizable mana motion, reusable presentation, clear ownership, and immediate
completion without an additional runtime dependency.

**Costs:** The flipbook mounts five SVGs instead of one. Sigil and Forge add geometry, motion, and
browser coverage to maintain. Fine ornaments and Forge's signature become less legible at 96px;
essential information must remain in the consuming region's status text.

**Risks:** An ornamental loader can distract or conceal a missing operation description. Prefer a
skeleton or retained results where appropriate, keep status meaningful, and respect reduced motion.
The 120ms glyph cadence requires browser-level synchronization coverage; SVG filter IDs must remain
unique when multiple Forge compositions are rendered.

## Evolution History

### 2026-12-03: Initial proposal reviewed against the local checkout

- Renumbered the external proposal from 0033 to 0034.
- Preserved existing Spinner/Button defaults and deferred any button API extension.
- Identified exit-timer cancellation, font-relative sizing, and screen/skeleton geometry issues in
  the reference implementation. Implementation and acceptance remain pending.

### 2026-12-03: Default spinner and button policy clarified with the developer

- Superseded the initial opt-in proposal: the WUBRG flipbook replaces the legacy spinner globally.
  Keep the public role name `Spinner`; remove its obsolete Lucide implementation after migration.
- Agreed to try a 160ms button indicator delay with immediate activation blocking. Preserve the
  label during the delay and restore it only after the indicator's exit completes.

### 2026-12-03: CSS flipbook implementation validated with the developer

- Replaced the reference proposal's React interval with five stacked glyphs and discrete CSS
  visibility changes. Keep the 120ms cadence in tokens and synchronize markers in CSS.
- Remove the exploratory timer hook; retain JavaScript for presence and hidden-tab suspension.

### 2026-12-03: Animation CSS ownership clarified with the developer

- Superseded the handoff's token-package loading stylesheet: flipbook CSS belongs beside `Spinner`,
  and composition-specific CSS belongs beside its owning component.
- Keep shared motion values in tokens, including `--duration-loading-mana-frame`; remove the
  misplaced `packages/tokens/src/web/loading.css` after relocating its implementation.

### 2026-12-08: Immediate button completion selected after timing evaluation

- Compared the initial 160/320/200ms policy with delayed appearance and immediate completion in
  `Experiments/Loading timing` in Storybook.
- Rejected minimum visibility and a blocking exit for buttons: at a 170ms request duration, the
  original policy adds approximately 510ms after the request completes.
- Retained the 160ms anti-flash delay, which postpones only the indicator's appearance. Completion
  releases the button immediately, regardless of the animation phase.
- Page-composition timings remain a separate proposal; the button decision does not validate them.

### 2026-12-09: Button appearance delay delegated to CSS

- Removed the exploratory `indicatorReady` state and effect. The button renders from `isLoading`;
  CSS coordinates the delayed indicator and label visibility, with immediate removal on completion.
- Verify timing with browser animation controls, not JavaScript fake timers.

### 2026-12-09: Sigil visual approved and extracted

- Approved the colored, opaque markers and their alignment on the outer ring after Storybook review
  in both themes.
- Extracted internal `Sigil` with a `playing` prop. Status text and loading semantics remain in the
  consuming region; the Storybook example supplies them through a decorator.
- Keep `Sigil` out of the package's public exports while Forge and the common `ManaLoader` API are
  still being developed.

### 2026-12-11: Retained compositions and public API consolidated

- Retained Spinner, Sigil, and Forge. Added the public `ManaLoader` API; Sigil and Forge remain
  internal.
- Selected 144px as the default stage, with 96px compact and 224px large variants. Forge's scan uses
  a visible blurred halo and a linear 2s traversal without endpoint dwell.
- Kept skeletons as the default for known content structure. Deferred screen integrations until the
  corresponding layouts and operations exist.
- Removed the generic page-loader/presence implementation plan and its unvalidated timing policy
  from the current decision. Loading-region semantics and copy belong to the consuming feature.
- Preserved earlier entries as historical decisions; the Current Decision section governs v1.

### 2026-12-11: Design-system scope activated after final verification

- Accepted the consolidated decision and completed lint, formatting, typecheck, unit tests, and the
  complete Storybook browser/a11y suite. Removed obsolete spinner code and discarded prototypes.
- Activated this ADR for the implemented design-system scope. Future screen integrations remain
  subject to their own layout, lifecycle, localization, and accessibility verification.

## References

- [Design system](../design/DESIGN.md)
- [ADR-0017: Tokens](./0017-packages-tokens-architecture.md)
- [ADR-0019: UI component architecture](./0019-web-ui-component-architecture.md)
- [ADR-0021: Icon sizing](./0021-icon-sizing-convention.md)
- [ADR-0032: Card search](./0032-card-search-architecture.md)
- [Card search specification](../specs/card-search.md)
- [Collection specification](../specs/collection.md)
- [Deck management specification](../specs/deck-management.md)
- [PDF generation specification](../specs/pdf-generation.md)

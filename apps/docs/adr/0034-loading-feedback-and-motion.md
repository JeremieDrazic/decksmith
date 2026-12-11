# ADR-0034: Loading Feedback, Skeletons, and Mana Motion Language

**Last Updated:** 2026-12-09  
**Status:** Draft  
**Context:** Decksmith

---

## Context

Decksmith already provides `Spinner`, `Skeleton`, `ManaIcon`, semantic tokens, and a reduced-motion
hook. Loading feedback should preserve useful content and communicate the kind of wait without
suggesting unmeasured progress.

The reviewed visual direction uses instantaneous W → U → B → R → G glyph changes every 120ms, with
three larger compositions for distinct operations. The external loading handoff is a design and
implementation reference; its code has not been validated against the repository.

ADR-0033 is already assigned to local JWT verification. This proposal uses ADR-0034 and remains
Draft until accepted and implemented. Scanner recognition, PDF jobs, imports, and deck analysis are
future integrations, not delivered capabilities of this change.

## Current Decision

### Feedback policy

| Situation                                        | Feedback                                                                           |
| ------------------------------------------------ | ---------------------------------------------------------------------------------- |
| Initial content fetch                            | Existing `Skeleton`, composed inside the owning feature to match its actual layout |
| Background refetch                               | Preserve available results; optional discreet inline feedback                      |
| Button action                                    | WUBRG flipbook `Spinner`, shown after 160ms; interaction blocked immediately       |
| Other compact indeterminate waits                | WUBRG flipbook `Spinner`                                                           |
| Blocking workspace or deck initialization        | Sigil                                                                              |
| Future card recognition or proxy/PDF preparation | Forge                                                                              |
| Future collection/decklist import or analysis    | Constellation                                                                      |

Do not introduce a card-grid skeleton while the owning screen still renders a list. Match the
skeleton to the implemented content geometry. Do not mount a page composition merely to demonstrate
it in a production route without an appropriate wait.

### Visual primitives and ownership

- `Spinner` becomes the canonical bare WUBRG flipbook. Replace its Lucide implementation, migrate
  all existing usages and stories, and remove obsolete rotating-spinner code and documentation.
  There is no opt-in flag and no parallel legacy spinner primitive.
- `ManaLoader` provides the decorative Sigil, Forge, and Constellation compositions, sharing the
  same flipbook implementation. The four visual forms do not require two public bare spinners.
- Reuse `ManaIcon`; do not duplicate mana paths or introduce an animation dependency.
- Change the glyph at 120ms intervals without morphing, fading, scaling, or rotating it. Decorative
  rings, scan lines, and traces move slowly; active markers follow the current glyph.
- Stack five existing `ManaIcon` SVGs and switch their visibility using discrete CSS keyframes.
  Define the 120ms frame cadence once in `packages/tokens`; derive the five-frame cycle from it.
  Synchronize glyphs and active markers through the same CSS timeline. React does not update state
  per frame. Remove the unused `useManaFlipbook` timer hook introduced during exploration.
- Keep loading-specific helpers colocated with the loading components. JavaScript handles presence
  and document-visibility subscriptions; CSS handles glyph cycling and decorative motion. Adding
  Motion is unnecessary for the flipbook; reconsider it separately if presence requirements justify
  the dependency.
- Default glyphs to semantic accent color. Any optional mana-colored rendering requires contrast
  review in both themes; existing pip foreground colors do not guarantee contrast on page
  backgrounds.
- Sigil's five decorative markers use the existing WUBRG color tokens with opaque fills and visible
  borders. Their centers lie on the outer circular track at equal angles. The active marker follows
  the flipbook and is distinguished by size and border; the central glyph retains the theme accent.
- Component layout and dimensions use Tailwind utilities and local cva maps. A small standalone
  flipbook can be 20px; button integration derives its indicator size from the button size variant.
  Do not size controls using font-relative loader CSS.
- Colocate flipbook keyframes and animation styles with `Spinner` in
  `packages/web-ui/src/ui/Spinner/Spinner.css`. Keep composition-specific animation CSS beside its
  owning component. These implementation details do not belong in `packages/tokens`.
- Shared motion values remain in `packages/tokens/src/web/motion.css`, including
  `--duration-loading-mana-frame: 120ms`. Component CSS consumes these tokens; `tokens.css` must not
  import component animation styles.
- Use existing semantic colors, radii, durations, and easings. No local palette or duplicated design
  tokens. Keep types in concept-specific `.types.ts` files and helpers/hooks in their own folders
  with colocated tests, following current repository conventions.
- `PageLoader` composes the decorative indicator with localized status and optional measured
  progress. Screen-specific skeletons remain in `apps/web`.

### Page-loader presence lifecycle (proposed)

The following page-composition timings remain a proposal for separate UX evaluation. They do not
apply to buttons, whose validated behavior is defined below.

- Default appearance delay: 160ms. Operations finishing sooner never mount the indicator.
- Minimum time before exit starts: 320ms from appearance, including the entrance animation.
- Entrance and exit: 200ms using existing normal-duration and easing tokens. Keep the indicator
  mounted until exit completes. Apply presence motion to the container, not individual glyphs.
- If loading resumes during exit, cancel removal and restore the visible state. Transitions must
  remain interruptible, without replaying an entrance from zero opacity on an already visible
  indicator. Clear timers on unmount and survive React StrictMode effect replay.
- Changes to reduced-motion preference or timing options during exit must settle the current phase;
  cancelling an exit timer must never leave the indicator permanently mounted.
- Keep SSR and initial hydration output consistent. Read browser visibility and motion preferences
  through effects or SSR-safe subscriptions.
- Under reduced motion, disable glyph cycling and ornament animations in CSS, show one static W
  glyph, and remove animated entrance and exit. Preserve the anti-flash delay and minimum visibility
  policy: these prevent flicker independently of movement.
- Pause glyph and decorative CSS animations while inactive or the document is hidden, preserving
  their position for resumption. Offscreen observation is deferred unless profiling identifies a
  need.

Keep `PageLoader` in a persistent parent driven by an explicit pending state. A Suspense fallback or
conditionally removed parent cannot guarantee an exit animation. Parents own `aria-busy`, content
visibility, interaction blocking, errors, empty states, and completion behavior.

### Button loading behavior

- Every loading button uses the flipbook by default, with a 160ms appearance delay. There is no
  minimum visible duration and no exit animation that delays completion.
- As soon as `isLoading` becomes true, block pointer and keyboard activation and expose the busy
  state and localized loading name. Blocking must include implicit form submission where relevant.
- During the appearance delay, retain the visible label and icons. If the operation finishes before
  160ms, the indicator never appears and the label never disappears.
- When the indicator appears, hide the label and icons while preserving their layout width.
- As soon as `isLoading` becomes false, remove the indicator, restore the label and icons, release
  activation blocking, and clear the busy/loading semantics together. Do not wait for an entrance or
  exit animation to finish. An explicitly disabled button remains disabled.
- `isLoading` is the sole React state input. Colocated button CSS delays indicator visibility and
  hides the label at the same threshold. Do not introduce React state, effects, or JavaScript timers
  for this visual delay. The delay value originates in `packages/tokens` and remains active under
  reduced motion to prevent flashes.
- Completion removes the indicator and cancels the label's CSS animation. Each new loading operation
  starts a fresh appearance cycle, including during rapid toggles.
- Keep this timing policy in the owning button, not inside the decorative `Spinner` primitive.
- Verify rapid toggles, pointer and keyboard activation, form behavior, stable width, accessible
  naming, reduced motion, and the absence of the legacy indicator.

### Status, progress, and accessibility

- Decorative glyph changes are hidden from assistive technology. Expose one localized loading
  status; translation belongs to the consuming app, with EN/FR keys in `packages/i18n`.
- Provide visible status text for contextual operations, using existing typography primitives.
- Only expose determinate progress when backed by actual measured data. Reject non-finite values; do
  not synthesize percentages from elapsed time or the animation frame.
- Keep job stages and lifecycle ownership in the relevant service/query feature. Queued, running,
  failed, retry, and completion states are not animation phases. Job persistence across routes
  belongs to future job integrations, not this UI primitive.
- Keep camera preview visible during future recognition work. Permission failure, timeout, unknown
  results, and manual recovery need a separate scanner workflow.

### Verification and implementation order

1. Review this Draft, then implement the reusable visual primitive and its stories incrementally.
2. Verify the complete WUBRG sequence, 119/120ms boundary, pause/resume, hidden-tab behavior,
   reduced motion, cleanup, and absence of per-glyph transitions. Test CSS frame boundaries with
   browser animation controls rather than JavaScript fake timers.
3. Implement presence and `PageLoader`; test short waits, minimum visibility, exit interruption,
   preference changes during exit, StrictMode, unmount cleanup, and SSR/hydration.
4. Add Storybook interaction/a11y coverage for all variants, sizes, both themes, reduced motion,
   rapid toggles, actual progress, and composed-component anatomy.
5. Migrate existing Spinner usages and integrate the button lifecycle. Remove the obsolete Lucide
   spinner implementation and its obsolete stories/examples. Preserve stale results and match
   skeletons to the owning screen. Defer feature-specific compositions when their operation does not
   exist yet. Test immediate button release after completion, including completion while the
   indicator is appearing, and cancellation before the 160ms threshold.
6. Run lint, formatting checks, typecheck, unit tests, and Storybook browser tests. Inspect both
   themes in a browser. Record failures and unverified cases before considering activation.

## Rationale

Skeletons preserve expected structure; retained data preserves context; contextual indicators
identify operations. Separating these concerns avoids a decorative loader becoming the default
response to every network request. A shared, explicit presence lifecycle makes timer cleanup and
interruption behavior testable without coupling UI primitives to routing or queries.

## Trade-offs

**Benefits:** Recognizable motion, canonical mana glyphs, explicit loading semantics, and stable
content during refetches without another runtime dependency.

**Costs:** Four visual forms and a presence lifecycle add maintenance and browser-test coverage. The
CSS flipbook mounts five SVGs instead of one, avoiding recurring React renders. Some compositions
initially exist only in Storybook until their corresponding features ship.

**Risks:** Long ornamental waits can obscure missing status; require visible operation text and real
job stages. Timing duplicated between JS and CSS can drift; verify actual transition timing. A fast
glyph cadence may distract; keep the bare indicator small and stop all motion when requested.
Contrast must be verified on actual surfaces, particularly for optional mana colors.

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
- Keep `Sigil` out of the package's public exports while Forge, Constellation, and the common
  `ManaLoader` API are still being developed.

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

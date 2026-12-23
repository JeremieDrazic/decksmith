# Decorative background implementation handoff

Status: visual direction reviewed and accepted by Jérémie on 2026-12-23. Three static variants are
retained: violet, subtle gold and mana colors, including the adjusted light theme. This is a
Storybook prototype; production integration and route placement remain separate work outside the
current **Build a deck** milestone. Read this guide before the historical exploration log.

## Start here

Read root AGENTS.md, working mode, design rules, DESIGN.md, frontend pitfalls and testing rules.
Inspect **Screens / Magic symbols** in Storybook. The latest source is in the isolated checkout:

```text
/private/tmp/decksmith-arcane-worktree
branch: feat/arcane-background
```

The branch contains the accepted source and assets. The local checkout path is a development
convenience; a fresh checkout of the PR branch contains the portable reference. Main's product
implementation has advanced independently; port this visual slice onto its current state rather than
replacing existing product screens with the local fixture.

## Accepted visual direction

- A continuous, composed doodle wallpaper inspired by the construction of a WhatsApp conversation
  background: varied small subjects, irregular groupings and tiny gap fillers.
- Magic/tabletop vocabulary: mana subjects, cards, decks, dice and other game doodles. The supplied
  illustration is decorative artwork; functional mana controls retain the canonical icon system.
- Fine outlined strokes, small motifs, moderate density. Keep the current image scale and density;
  do not replace them with evenly spaced icons, regular rows or a sparse scatter.
- Three variants: violet, subtle gold and mana colors. In the mana variant, surrounding doodles
  remain violet and only the labeled mana subjects receive mana colors.
- Entirely static. Jérémie explicitly removed the illumination animation and its pause button.
- A soft central attenuation reduces visual competition around the logo and sign-in form.
- Light and dark themes follow the existing `.dark` class. Both were visually checked on desktop and
  mobile; the light mana variant has its own balanced ink strengths.

No route-to-variant mapping has been decided. Mana on the dark login screen and violet elsewhere
were recommendations in conversation, not an accepted automatic theme rule. No preference setting or
persistence was requested. The three tone buttons belong to the comparison fixture.

## Working preview

From the isolated checkout, run `pnpm --filter @decksmith/storybook dev`. Port 6006 was used during
review. The copied local dependency environment may need
`pnpm --config.verify-deps-before-run=false --filter @decksmith/storybook dev`; that flag is a local
checkout workaround, not a required product configuration.

| Preview                     | Story ID                                                 |
| --------------------------- | -------------------------------------------------------- |
| Interactive tone comparison | `screens-magic-symbols--playground`                      |
| Gold                        | `screens-magic-symbols--gold`                            |
| Mana, dark theme            | `screens-magic-symbols--mana`, with `globals=theme:dark` |
| Mana, light theme           | `screens-magic-symbols--light-mana`                      |
| Mobile mana                 | `screens-magic-symbols--mobile-mana`                     |
| Mobile light mana           | `screens-magic-symbols--mobile-light-mana`               |
| All three side by side      | `screens-magic-symbols--compare`                         |
| Background only             | `screens-magic-symbols--field-only`                      |

Use `http://localhost:6006/?path=/story/<story-id>`; add `&globals=theme:dark` when needed. Violet
and gold also have light/mobile companion stories in the source.

## Files to carry forward

Runtime reference:

- `apps/web/src/prototypes/arcane-background/MagicBackground.tsx`
- `apps/web/src/prototypes/arcane-background/MagicBackground.css`
- `apps/web/src/prototypes/arcane-background/MagicBackground.stories.tsx`

Runtime assets under `apps/web/src/prototypes/arcane-background/assets/`:

- `magic-chat-doodles-v4-wide-fine.png`: violet/gold source, about 3.2 MB.
- `magic-mana-neutral.png`, `magic-mana-white.png`, `magic-mana-blue.png`, `magic-mana-black.png`,
  `magic-mana-red.png`, `magic-mana-green.png`: cached alpha masks for the mana variant, about 2 MB
  combined. All six are required.

Provenance records under `apps/storybook/public/prototype-backgrounds/`:

- `magic-chat-doodles-v4.md` and `magic-mana.md`: exact imagegen prompts and rendering details.
  Preserve these records with the artwork.

Build inputs, not runtime requirements:

- `apps/storybook/public/prototype-backgrounds/magic-mana-segmentation.png`: saturated subject
  labels generated from the wide illustration.
- `scripts/bake-mana-masks.mjs`: extracts cached alpha masks using existing Playwright/Chromium.
  With Storybook running, execute `node scripts/bake-mana-masks.mjs` from the checkout root. Runtime
  rendering performs no analysis, canvas processing or per-frame work.

Older arcane studies, procedural generators, pulse SVGs and unrelated texture studies are excluded
from this PR. No animation token is needed by the accepted static design.

## Rendering contract

The component accepts `tone?: 'violet' | 'gold' | 'mana'`, defaults to violet and is absolutely
positioned within a positioned parent. The decorative wrapper is `aria-hidden`, ignores pointer
input and clips overflow. There is no `playing` prop or pause state.

Violet/gold use one cached luminance mask, tinted with `text-faint` or `brand`. Mana uses six cached
alpha-mask layers tinted with existing token utilities. The drawing repeats at **1200 × 525 CSS
pixels**; that size is shared across variants. A soft ellipse centered at **50% / 42%**, with radii
**280 / 360 pixels**, attenuates the field near the form. This placement was reviewed with the
sign-in fixture; reassess it when integrating another layout.

| Layer                    | Token, light / dark          | Opacity, light / dark |
| ------------------------ | ---------------------------- | --------------------- |
| Violet / neutral doodles | `text-faint`                 | 16% / 16%             |
| Gold wallpaper           | `brand`                      | 4.5% / 4.5%           |
| White mana               | `mtg-white`                  | 16% / 3.5%            |
| Blue mana                | `mtg-blue`                   | 10% / 12%             |
| Black mana               | `mtg-black` / `mtg-black-fg` | 6% / 6.5%             |
| Red mana                 | `mtg-red`                    | 8% / 9%               |
| Green mana               | `mtg-green`                  | 10% / 13%             |

Light overrides use `:root:not(.dark)` in the stylesheet; the dark baseline lives in the layer
classes. The stylesheet uses `@reference '../../styles/globals.css'` for token utilities. Adjust
that reference if the component moves. No new dependency was added.

## Integration work remaining

1. Reconcile this small visual slice with the current main branch and select its production screens
   with Jérémie. Preserve all three approved variants without inventing a settings flow.
2. Choose the component's ownership using ADR-0019. Keep the local sign-in fixture and comparison
   controls in Storybook; use the existing production auth form and behavior.
3. Preserve the colocated runtime assets and relative CSS references when moving the component. Vite
   resolves and bundles these URLs, including under Storybook's deployed `/design-system/` prefix.
   Recheck the built app's asset requests after integration; do not replace them with absolute
   Storybook-public URLs.
4. Evaluate asset encoding and transfer size for production while preserving fine strokes and
   transparency. Inspect any optimized output against the accepted artwork at the same scale.
5. Recheck layout, readable form/content contrast, stacking, pointer input, keyboard access and
   overflow in both themes and on phone/desktop. Test theme changes without remounting. Keep the
   runtime background static and its decorative DOM small.
6. Follow delivering.md: run `pnpm verify` and `pnpm review`, applicable journey checks and
   cross-agent review before the implementation PR reaches Jérémie. Stop at the PR.

## Built preview check

After `pnpm --filter @decksmith/storybook build`, run `node scripts/check-background-build.mjs`. It
serves the build under `/design-system/`, decodes every variant's masks, checks static rendering and
verifies the 320px fixture controls do not overlap branding. Mobile comparison controls have
reserved top space; they are not a production navigation proposal.

## Validation reference

For the final light-theme adjustment, targeted lint and Storybook TypeScript checking passed. The
MagicBackground Storybook file passed **12 stories**, including token color/opacity changes on a
light-to-dark switch, keyboard/pointer tone selection, mask loading and absence of animation.
Chromium screenshots were inspected on desktop and phone, including light mana. Browser checks
reported no page errors or horizontal overflow; the static field preserved pixels over time.

The PR description records final full verification and independent review results. Re-run
`pnpm verify` and `pnpm review` after integration changes. Visual acceptance does not imply
production acceptance, a merge, or a final decision about which variant each route uses.

For the iteration history, see [the exploration log](./arcane-background-exploration.md). Its
earlier sections describe rejected or superseded designs; the current source and this guide take
precedence for the accepted visual direction.

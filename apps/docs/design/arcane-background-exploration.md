# Decorative background exploration

Status: Jérémie accepted the static violet, subtle gold and mana variants on 2026-12-23, including
the adjusted light mana palette. This Storybook exploration remains outside the current Build a deck
milestone. Production placement is undecided. See the
[implementation handoff](./background-implementation.md) for the accepted rendering contract.

## Accepted composition

The reference is the composition of a WhatsApp conversation wallpaper: a continuous field of small
outlined drawings, varied silhouettes and irregular groupings, with tiny details filling the gaps.
Magic/tabletop subjects make the artwork specific to Decksmith. Sparse icons, regular glyph rows,
large symbols and excessive density were rejected during review.

The actual classic
[WhatsApp doodle tile](https://raw.githubusercontent.com/nufrankz/whatsapp-css/master/assets/data-asset-chat-background.png)
was inspected as a composition reference. The served artwork is a new imagegen illustration, not
that reference asset. Functional mana controls continue to use canonical icons; this background is
decorative interpretation.

The final wide composition repeats at 1200 × 525 CSS pixels. Its horizontal period was extended
fourfold from the earlier portrait experiment while preserving small motif scale and overall
density. Fine pen strokes and a soft central attenuation keep the logo and form readable. Exact
prompts are in `apps/storybook/public/prototype-backgrounds/magic-chat-doodles-v4.md`.

## Three static variants

Violet tints the drawing with `text-faint` at 16% opacity; gold uses `brand` at 4.5%. The mana
variant keeps surrounding doodles violet and uses six cached alpha masks to tint labeled mana
subjects through existing MTG tokens. White uses ivory. Black uses pale `mtg-black-fg` on dark
canvas and `mtg-black` on light paper. Light-theme ink strengths are adjusted separately to balance
all five colors. See the handoff for exact values and story IDs.

The segmentation source, extraction workflow and exact edit prompt are documented in
`apps/storybook/public/prototype-backgrounds/magic-mana.md`. All source images and generated masks
needed to reproduce the accepted variant are included. No new dependency was added.

Jérémie explicitly removed the earlier illumination animation and its pause button. Runtime
rendering is static, pointer-transparent and hidden from assistive technology. Earlier studies, live
SVG generators and animated layers are excluded from this proposal.

## Performance lesson

An earlier live procedural SVG prototype had roughly 1,469 decorative descendants and visible jank.
A local three-second Chromium comparison measured about 31 fps and 2,509 ms of main-thread task
time; caching brought that experiment to about 60 fps and 21 ms. These are historical local
measurements, not a production benchmark for the final artwork. The accepted static implementation
uses one decorative layer for violet/gold or six cached mask layers for mana, with no per-frame
processing. Production transfer size still needs assessment before adopting the artwork.

## Validation

Final targeted lint and Storybook TypeScript checking passed. Twelve stories cover tone selection,
mask loading, no animation, both themes and light/dark palette switching. Chromium previews were
inspected on desktop and phone, including the final light mana adjustment. Integration and its
production journey verification remain separate work.

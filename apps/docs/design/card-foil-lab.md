# Card material lab

**Date:** 2026-12-22

**Status:** isolated implementation spike; visual calibration and production adoption await review.

## Scope and access

Jérémie requested a new worktree to explore a manipulable 3D Magic card and different foil
materials. This work is parallel to, and does not reorder, the Build a deck milestone.

From the worktree root:

```sh
pnpm install
pnpm exec turbo build --filter=@decksmith/web^...
pnpm --filter @decksmith/web exec vite --port 3102 --strictPort
```

Open <http://localhost:3102/lab/foil>. No API, database or sign-in is required. Storybook contains
`Experiments/Card material lab`, `Foil controls`, `Foil viewport`, and `Foil scene`.

Compare nonfoil, traditional, etched, surge and galaxy on one reference image while retaining angle,
light, strength and zoom. Reset preserves the reference card. Desktop supports dragging; Turn and
Tilt sliders provide equivalent keyboard and touch controls. There is no automatic animation.
Reflective-area masks can be inspected in grayscale. Artwork and text window rectangles follow the
visible layout of each reference image; they are not physical foil-coverage measurements. The image
remains a static fallback during loading and after renderer failure.

The standalone lab does not itself enforce print availability or call the API. Product integration
is described below. Uploaded images, publisher masks and calibrated per-print reproduction remain
out of scope. Presets can be applied to either reference image regardless of print availability.

## Visual direction

Use the existing Decksmith palette: background `bg` (#0f0e17 dark / #faf9f4 light), `surface`,
`surface-raised`, `text`, `text-muted`, and `accent`; no duplicate UI tokens. Outfit carries the
heading and controls; JetBrains Mono carries numerical settings. These are existing design-system
choices, not new brand decisions.

The card is the focal point. A large inspection stage sits beside a narrow material panel on a wide
screen; on a phone the panel follows it in document flow. Labels and prose are left aligned. Avoid
decorative charts, unrelated hero imagery or a dashboard tile grid: the actual shader is the thing
being evaluated. The stage uses theme-aware tokens; material colors represent reflected light and
are intentionally independent of the UI theme.

## Foil families researched

Representative families, not an exhaustive registry of every Secret Lair or manufacturing variant.
The visual targets below are rendering interpretations; the linked publisher guides establish the
treatments and show examples, not engineering specifications for their manufacture.

| Family                          | Rendering target                                                                        | Reference                                                                                                                 |
| ------------------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Traditional / retro traditional | Broad iridescent reflection; selective zones vary with frame and printing               | [Commander Legends](https://magic.wizards.com/en/news/feature/collecting-commander-legends-2020-10-26)                    |
| Etched                          | Fine metallic grain and a restrained satin response; distinct from textured foil        | [Double Masters 2022](https://magic.wizards.com/en/news/feature/collecting-double-masters-2022-and-product-overview)      |
| Surge                           | Moving bands produced by an anchored ripple pattern under changing light                | [The Lord of the Rings](https://magic.wizards.com/en/news/feature/collecting-the-lord-of-the-rings-tales-of-middle-earth) |
| Galaxy                          | A fixed field of small reflective motifs and larger circles                             | [Galaxy overview](https://draftsim.com/mtg-galaxy-foil/)                                                                  |
| Textured                        | Embossed patterns; needs surface-normal or height data for more faithful light response | [Double Masters 2022](https://magic.wizards.com/en/news/feature/collecting-double-masters-2022-and-product-overview)      |
| Halo                            | Swirling reflective patterns                                                            | [March of the Machine](https://magic.wizards.com/en/news/feature/collecting-march-of-the-machine)                         |
| Double rainbow                  | A stronger layered spectral response, independent of serialization itself               | [March of the Machine](https://magic.wizards.com/en/news/feature/collecting-march-of-the-machine)                         |
| Confetti                        | Discrete reflective flakes rather than a continuous gradient                            | [Wilds of Eldraine](https://magic.wizards.com/en/news/feature/collecting-wilds-of-eldraine)                               |
| Fracture                        | Angular reflective fragments                                                            | [Duskmourn](https://magic.wizards.com/en/news/feature/collecting-duskmourn)                                               |
| Mana                            | Repeated mana symbols in the reflective layer                                           | [Foundations](https://magic.wizards.com/en/news/feature/collecting-foundations)                                           |
| Dragonscale                     | An embossed scale-like pattern                                                          | [Tarkir: Dragonstorm](https://magic.wizards.com/en/news/feature/collecting-tarkir-dragonstorm)                            |
| Gilded                          | Raised gold-colored frame elements atop traditional foil                                | [Streets of New Capenna](https://magic.wizards.com/en/news/feature/collecting-streets-of-new-capenna-2022-04-07)          |
| Oil slick raised                | Dark ink, iridescence and raised details                                                | [Phyrexia: All Will Be One](https://magic.wizards.com/en/news/feature/collecting-phyrexia-all-will-be-one)                |

Borderless, showcase and extended art describe presentation, not foil materials. Serialized
identifies numbered copies, not a single optical treatment. Etched must not be used as a synonym for
embossed/textured. Patterned treatments and glossy historical variants remain further research.

## What the public data actually supplies

[Public Scryfall card types](https://github.com/scryfall/api-types/blob/main/src/objects/Card/CardFields.ts)
provide `finishes`, optional `promo_types`, and image URLs. Those metadata can identify some special
treatments. They do not expose per-pixel reflective masks, surface normals or height maps. Decksmith
currently persists `finishes` and images but does not ingest `promo_types`; no such data contract is
added here. The collection spec's legacy `is_foil` / `image_uris` examples do not match the current
camelCase DTOs and must not be copied as implementation contracts.

No complete public per-print foil-mask dataset was found in the initial research. This is a search
result, not proof that none exists. The Wilds of Eldraine page embeds `spatial-card` components for
Necropotence traditional foil and Doubling Season confetti foil, using Contentful entry IDs. This is
evidence of selected official digital renders, not evidence that their source textures are available
under a reusable license or that they cover the card catalog. No private API, credentials or scraped
rendering asset collection is used in this spike.

A flat scan cannot recover a foil mask reliably: dark ink can cover reflective stock, and a bright
region may be painted rather than reflective. Image luminance or AI segmentation would produce an
approximation, not physical measurements. A future calibrated showcase could pair a few
hand-authored per-print masks with reference photos/videos under multiple angles. Such masks should
be keyed by printing and face, never just by card name or artwork ID.

## Assets and validation

The two local JPEG references are Scryfall's large images:

- [Breeding Pool, UNF 286](https://scryfall.com/card/unf/286/breeding-pool), Scryfall ID
  `830eb270-f7aa-4694-8fe1-7c19e148a39f`, illustrated by Bruce Brenneise.
- [Inferno Titan, M11 146](https://scryfall.com/card/m11/146/inferno-titan), Scryfall ID
  `f1e4a028-6462-4373-9864-a8adfc78d52b`, illustrated by Kev Walker.

Artwork belongs to Wizards of the Coast and its artists. Local references make the experiment and
browser tests independent of the image CDN; image credits and links remain visible in the lab.

Reducer tests cover bounded drags/zoom, invalid numeric input, comparison preserving material
settings, and reset retaining the chosen image. A viewport test exercises a renderer error, ensuring
loading stops and the static image returns. Stories check pointer/keyboard controls, accessible
names/states, material shader completion, fallback, light theme and phone width. Native range
keyboard actions are checked with Playwright key events: Storybook's synthetic `userEvent.keyboard`
does not perform native range default actions.

See [ADR-0036](../adr/0036-card-foil-lab.md) for dependency and rendering trade-offs.

## Review adjustment: traditional foil and artwork bounds

The initial traditional shader added a broad white highlight and an arbitrary UV rainbow, making the
card look washed out. Its revised response uses a grating direction anchored to the card,
incident/view directions in tangent space, and an elongated reflection band. Spectral modulation is
mostly multiplied through the printed color to retain black ink; the clear-coat highlight is smaller
and tighter. This is still an artistic approximation, not measured optical reproduction.

The initial artwork window also used one shared inset rectangle with an inward feather. Each
reference now supplies artwork/text rectangles in source-image pixels. A tested conversion flips the
image Y axis into UV space, and edge antialiasing straddles the specified boundary. Inferno Titan
covers its full artwork panel; Breeding Pool covers the wider visible borderless artwork between its
title/type bars. This matches the lab references' layouts, not arbitrary future cards.

## Approved product integration

Jérémie approved the revised visual direction and the first product integration. `/cards/$oracleId`
now supports inline inspection; `/settings` persists automatic activation and drag/hover behavior.
The product viewer only offers finishes available for the selected printing, with a static fallback
for unknown/unsupported material metadata. The lab retains free comparison. Grids stay static;
collection/deck contexts can later reuse the tested inspection overlay without rebuilding the scene.
See [ADR-0036](../adr/0036-card-foil-lab.md) and the
[Claude handoff](../context/handoffs/card-foil-viewer-claude.md) for implemented contracts and
limits.

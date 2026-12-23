# Magic mana colors — static variant

Source: `magic-chat-doodles-v4-wide-fine.png`, edited with the built-in image_gen tool on
2026-12-23. The result is `magic-mana-segmentation.png`. Its saturated colors label subjects; they
are not the displayed palette. The generated labeling is illustrative, not canonical icon data.

Runtime masks live in `apps/web/src/prototypes/arcane-background/assets/`, colocated with the
component and referenced through relative CSS URLs so Vite bundles them for subpath hosting.

With Storybook running, `node scripts/bake-mana-masks.mjs` extracts six cached alpha masks: neutral
doodles, white, blue, black, red and green mana. Paper is removed through channel differences;
low-level segmentation noise is discarded and alpha coverage quantized to keep assets small. No
image analysis runs in the component. All masks share the same dimensions, repeat size and central
attenuation. Runtime colors come from existing Tailwind token utilities.

| Subject       | Token (light / dark)         | Opacity (light / dark) |
| ------------- | ---------------------------- | ---------------------- |
| Other doodles | `text-faint`                 | 16% / 16%              |
| White mana    | `mtg-white`                  | 16% / 3.5%             |
| Blue mana     | `mtg-blue`                   | 10% / 12%              |
| Black mana    | `mtg-black` / `mtg-black-fg` | 6% / 6.5%              |
| Red mana      | `mtg-red`                    | 8% / 9%                |
| Green mana    | `mtg-green`                  | 10% / 13%              |

Black uses dark ink on light paper and its pale foreground token on the dark canvas. White mana
needs more opacity on light paper. Blue, red and green are slightly attenuated in light mode to
balance the five colors. Theme overrides follow the existing `.dark` class without JavaScript. The
variant has no animation, and remains hidden from assistive technology and excluded from pointer
input.

## Exact edit prompt

Edit target: this exact wide 1896x830 black-on-white Magic/tabletop doodle wallpaper. Make a
technical COLOR SEGMENTATION version, NOT a new drawing. Preserve every single line, object
position, shape, fine stroke weight, crop, canvas aspect ratio and grouping EXACTLY. Change ONLY the
ink colors of recognizable five mana subjects: all sun/sunburst/white mana symbols use pure yellow
RGB(255,255,0); all water drops use pure blue RGB(0,0,255); all skulls use pure cyan RGB(0,255,255);
all flame/fire/lightning mana symbols use pure red RGB(255,0,0); all trees use pure green
RGB(0,255,0). Entire strokes/outlines only, KEEP WHITE INTERIORS (no fill); do not introduce circles
or pips. All remaining doodles (cards, dice, decks, tap arrows, stars, rings, curls and gap fillers)
MUST remain BLACK. Background pure WHITE. These saturated colors are machine-readable semantic
labels that will later be recolored and made very faint in CSS, not final artwork. No shaded colors,
no gradients, no new subjects, no typography. Most important: exact pixel alignment and preservation
of original layout and thin pen strokes. Do not remove any doodle or alter the composition.

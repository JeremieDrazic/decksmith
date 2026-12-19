# Visual Identity

_Updated: 2026-06-10_

---

## Mood & Direction

Decksmith is a tool for MTG players who care about their collection. The design should feel like the
hobby itself: **warm, tactile, crafted** — not like a corporate productivity app.

Reference points: MTG Arena (depth, card art, color identity) × Linear (clean, focused, fast).

The non-negotiable differentiator: **no flat corporate SaaS palette**. No pure black, no cool grey,
no blue primary CTA.

---

## What Makes This Not SaaS

1. **Warm-dark background** — purple-black tint (`#0f0e17`), not the cool grey of GitHub or the pure
   black of Linear
2. **Amber brand + violet accent** — amber (`#e8b84b`) is the brand identity color (logo, ornaments,
   dark mode buttons). Violet (`#5b4fcf`) is the light mode interactive accent. No major MTG tool
   uses either combination
3. **Cards with depth** — subtle inner shadow + amber border glow on hover
4. **Deck cards use commander artwork** as blurred background with dark gradient overlay (MTG Arena
   style)
5. **Mana symbols rendered as colored icons** — never plain text like "2UG"
6. **Subtle grain texture** on surfaces — CSS noise filter at 2–3% opacity
7. **Strong typographic hierarchy** — sections breathe, not everything at the same visual weight
8. **MTG section separators** — `─────◈─────` used as section dividers

---

## Colour Palette

### Semantic Tokens

| Token            | Dark (`.dark`) | Light (`:root`) | Usage                               |
| ---------------- | -------------- | --------------- | ----------------------------------- |
| `bg`             | `#0f0e17`      | `#f1eff6`       | Page background                     |
| `surface`        | `#1a1827`      | `#faf9fd`       | Cards, panels                       |
| `surface-raised` | `#2b2740`      | `#ffffff`       | Elevated surfaces                   |
| `surface-hover`  | `#38324f`      | `#e9e5f4`       | Hover state on interactive surfaces |
| `border`         | `#2e2b47`      | `#bfb8d0`       | Borders                             |
| `border-subtle`  | `#302b44`      | `#dcd7e7`       | Dividers                            |
| `border-focus`   | `#e8b84b`      | `#5b4fcf`       | Focus ring                          |
| `text`           | `#f0eef8`      | `#0f0e17`       | Primary text                        |
| `text-muted`     | `#a8a2cc`      | `#524d80`       | Secondary text                      |
| `text-faint`     | `#524d80`      | `#7b75a8`       | Decorative only — fails AA          |

### Interactive Accent

Mode-specific. Dark mode: amber (warm, crafted feel). Light mode: violet (contrast on parchment).

| Token           | Dark        | Light        | Usage                             |
| --------------- | ----------- | ------------ | --------------------------------- |
| `accent`        | `#e8b84b`   | `#5b4fcf`    | Primary buttons, active states    |
| `accent-hover`  | `#c49a1a`   | `#4a3db0`    | Button hover                      |
| `accent-subtle` | amber @ 12% | violet @ 8%  | Subtle tint, selected backgrounds |
| `accent-border` | amber @ 30% | violet @ 25% | Focused borders, hover glow       |
| `accent-text`   | `#e8b84b`   | `#3d319a`    | Accent-colored text (WCAG AA ✓)   |
| `on-accent`     | `#0f0e17`   | `#ffffff`    | Text ON accent button             |

### Brand Amber (decorative only)

| Token   | Dark      | Light     | Usage                               |
| ------- | --------- | --------- | ----------------------------------- |
| `brand` | `#e8b84b` | `#c49a1a` | Ornaments, `─────◈─────` separators |

**Warning:** `brand` in light mode (`#c49a1a` on `#f1eff6`) fails AA. Never use for readable text.
Decorative and ornamental use only (same rule as `text-faint`).

### Status Colours

| Token     | Dark      | Light     | Usage                 |
| --------- | --------- | --------- | --------------------- |
| `success` | `#22c55e` | `#22c55e` | Owned cards, coverage |
| `warning` | `#f59e0b` | `#d97706` | Partial coverage      |
| `error`   | `#ef4444` | `#ef4444` | Missing, errors       |
| `info`    | `#5b9cf6` | `#2563eb` | Informational         |

Each has a `-subtle` (tinted background) and `-text` (accessible text color) variant. See
`packages/tokens/src/semantic/colors.ts` for exact values. `info` ≠ `mtg-blue` — different semantic
meaning, never substitute one for the other.

### MTG Colour Identity (WUBRG)

Used for: deck colour indicators, mana cost symbols, colour distribution charts, filter dots.

| Colour         | Token           | Value                                |
| -------------- | --------------- | ------------------------------------ |
| White (Plains) | `mtg-white`     | `#f5f0d8` (dark) / `#c8b96e` (light) |
| Blue (Island)  | `mtg-blue`      | `#1a6eb5`                            |
| Black (Swamp)  | `mtg-black`     | `#160d22`                            |
| Red (Mountain) | `mtg-red`       | `#cc2222`                            |
| Green (Forest) | `mtg-green`     | `#006e3c`                            |
| Colorless      | `mtg-colorless` | `#8fa3b0`                            |
| Multicolour    | `mtg-multi`     | `#c9a84c`                            |

MTG colours represent the game's colour identity system — not UI states. `mtg-red` ≠ `error`.

---

## Typography

### Fonts

| Role           | Font           | Usage                                    |
| -------------- | -------------- | ---------------------------------------- |
| `font-display` | Outfit         | Headings, navigation, labels             |
| `font-body`    | Outfit         | Body text (same family, consistent feel) |
| `font-mono`    | JetBrains Mono | Stats, card counts, prices, mana costs   |

Both fonts are self-hosted from `apps/web/public/fonts/`, `font-display: optional` (no FOUT).

### Type Scale

| Token  | px  | Line height | Usage                    |
| ------ | --- | ----------- | ------------------------ |
| `xs`   | 12  | 1.5         | Badges, metadata, labels |
| `sm`   | 14  | 1.5         | Secondary body, captions |
| `base` | 16  | 1.6         | Primary body             |
| `lg`   | 18  | 1.5         | Lead text                |
| `xl`   | 20  | 1.4         | Sub-headings             |
| `2xl`  | 24  | 1.3         | Section headings         |
| `3xl`  | 30  | 1.2         | Page titles              |
| `4xl`  | 36  | 1.1         | Large headings           |

---

## Spacing

4px base grid: `4 / 8 / 12 / 16 / 20 / 24 / 32 / 40 / 48 / 64 / 80 / 96 / 128`

---

## Border Radius

### Semantic roles — use these in components

| Role             | Usage                                  |
| ---------------- | -------------------------------------- |
| `shadow-popover` | Popovers, menus and floating selectors |
| `shadow-overlay` | Dialogs and drawers                    |
| `shadow-card`    | Cards and panels                       |
| `shadow-accent`  | Accent glow for interactive surfaces   |

Use semantic roles. Floating panels use `surface-raised` and a shadow without an ornamental rim.
Preserve visible keyboard focus. See
[the decision](./decisions.md#floating-surfaces-and-desktop-density-2026-12-13).

### Scale — reference only

| Token         | Value  |
| ------------- | ------ |
| `radius-sm`   | 4px    |
| `radius-md`   | 8px    |
| `radius-lg`   | 12px   |
| `radius-xl`   | 16px   |
| `radius-2xl`  | 24px   |
| `radius-full` | 9999px |

---

## Shadows

### Semantic roles — use these in components

| Token            | Value (= scale alias) | Use cases                                               |
| ---------------- | --------------------- | ------------------------------------------------------- |
| `shadow-popover` | = shadow-sm           | Small dropdowns, hints (tooltips use shadow-inset only) |
| `shadow-card`    | = shadow-md           | Cards, panels, menus                                    |
| `shadow-overlay` | = shadow-lg           | Modals, dialogs, drawers                                |
| `shadow-accent`  | mode-specific glow    | Hover/focus glow on interactive surfaces                |

**Rule:** components always use a semantic role — `shadow-card`, not `shadow-md`. Combining
`shadow-card + shadow-accent` is the standard card hover state.

### Scale — reference only

Violet-tinted in both modes. Light uses the accent color (`#5b4fcf`). Dark uses rim-light
(`rgba(168,162,204,X)`) — drop shadows are invisible on the near-black background, so elevation is
expressed via a colored rim + soft outer glow instead.

| Token       | Light                                                             | Dark                                                                                                        |
| ----------- | ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `shadow-sm` | `0 1px 6px rgba(91,79,207,0.22)`                                  | `0 0 0 1px rgba(168,162,204,0.45), inset 0 1px 0 rgba(168,162,204,0.10)`                                    |
| `shadow-md` | `0 4px 18px rgba(91,79,207,0.30)`                                 | `0 4px 24px rgba(168,162,204,0.18), 0 0 0 1px rgba(168,162,204,0.55), inset 0 1px 0 rgba(168,162,204,0.12)` |
| `shadow-lg` | `0 8px 32px rgba(91,79,207,0.38), 0 0 0 1px rgba(91,79,207,0.10)` | `0 8px 36px rgba(168,162,204,0.22), 0 0 0 1px rgba(168,162,204,0.60), inset 0 1px 0 rgba(168,162,204,0.14)` |

---

## Animation

Two-mode motion system. Direction A (micro interactions): 50–200ms, ease-out. Direction B (moments
clés): 300–500ms, ease-spring or ease-in-out.

| Token              | Value                             |
| ------------------ | --------------------------------- |
| `duration-instant` | 50ms                              |
| `duration-fast`    | 100ms                             |
| `duration-normal`  | 200ms                             |
| `duration-slow`    | 350ms                             |
| `duration-page`    | 300ms                             |
| `duration-story`   | 500ms                             |
| `ease-out`         | cubic-bezier(0, 0, 0.2, 1)        |
| `ease-spring`      | cubic-bezier(0.34, 1.56, 0.64, 1) |

`prefers-reduced-motion: reduce` resets all durations to 0ms via a media query in `tokens.css`.

---

## MTG-Specific Touches

Applied only where contextually relevant — never decorative noise.

| Element             | MTG touch                                                             |
| ------------------- | --------------------------------------------------------------------- |
| Colour indicator    | ManaSymbol inline SVG glyphs `{W}{U}{B}{R}{G}` (official MTG symbols) |
| Colour tints        | WUBRG tokens (`mtg-blue`, etc.) used for bg, text, tags, charts       |
| Deck card           | Commander artwork blurred as background + dark gradient               |
| Mana cost           | ManaCost inline SVG glyphs (coloured), not plain text                 |
| Format badge        | Styled stamp/seal                                                     |
| Coverage indicator  | ✓ green / ⚠ amber / ✗ red — card-stamp style                          |
| Section separator   | `─────◈─────`                                                         |
| Foil card thumbnail | CSS shimmer gradient animation                                        |
| Card rarity         | Set symbol colour (common/uncommon/rare/mythic)                       |

---

## Navigation

The executable AppShell and [card browser handoff](./card-browser-implementation.md) are the current
reference. Early full-product sketches are not a destination checklist.

### Desktop

Use the persistent rail from 768px. Expanded/folded state is seeded from existing SSR cookies;
desktop focus mode can hide the rail while preserving that preference. The brand belongs to the rail
and the page heading belongs to content. The compact top bar carries account access and the desktop
focus action.

### Mobile

Use one floating bottom navigation with icons and visible labels. NAV_ITEMS is shared with the
desktop rail and currently contains Dashboard and Cards. Show live destinations as they become
available; do not add disabled planning entries or a fixed set of four/five icons. The top bar
carries the brand and account menu. Card search and its filter-sheet trigger live in the page.
Global header search and the deck-add workflow remain deferred.

Keep mobile action targets at least 44px and preserve the safe area below fixed navigation.

---

## Icons

| Usage            | Library      | Notes                                                      |
| ---------------- | ------------ | ---------------------------------------------------------- |
| UI icons         | Lucide React | Consistent with shadcn/ui, tree-shakeable                  |
| MTG mana symbols | mana-font    | Inline SVG paths through ManaIcon, ManaSymbol and ManaCost |

Use ManaIcon → ManaSymbol → ManaCost for canonical mana glyphs. Do not introduce a CSS icon font or
replace them with colored circles. Edition symbols are separate printing metadata. The card browser
bundles fixture SVGs; its production catalogue strategy remains an integration choice.

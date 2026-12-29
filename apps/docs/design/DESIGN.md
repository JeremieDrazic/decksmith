# Design System — Quick Reference

_This file is @imported in CLAUDE.md as session context. Keep it short. Full details in the files
linked below._

Use the semantic values in `packages/tokens` and the public exports of `@decksmith/web-ui`. In
Storybook, look under **Components/UI**, **Components/MTG**, **Patterns** and **Screens** before
building. For card screens, read the [implementation handoff](./card-browser-implementation.md)
before integrating the prototype. Read the [component reuse guide](./component-reuse.md) when
planning or reviewing a screen. Follow [ADR-0015](../adr/0015-design-system-architecture.md) for
screen review and [ADR-0019](../adr/0019-web-ui-component-architecture.md#component-lifecycle) for
component decisions.

---

## Reference scope

For the reviewed card journey, **Screens / Card browser** and the
[implementation handoff](./card-browser-implementation.md) define the current layout and interaction
contract. This quick reference defines cross-screen visual rules. ADR-0015/0019 define review and
component ownership; typed API contracts define available production data. Report disagreements
between current references before changing the approved direction.

Older ASCII screen sketches and early search proposals are planning context. They do not override
the reviewed stories or turn deferred features into production requirements.

## Key Values

| Token          | Dark mode | Light mode | Notes                                                         |
| -------------- | --------- | ---------- | ------------------------------------------------------------- |
| Background     | `#0f0e17` | `#f1eff6`  | Warm purple-black / lavender off-white                        |
| Surface        | `#1a1827` | `#faf9fd`  |                                                               |
| Surface raised | `#2b2740` | `#ffffff`  |                                                               |
| Control border | `#867fab` | `#80799e`  | Form controls at rest, `border-interactive`                   |
| Accent         | `#e8b84b` | `#5b4fcf`  | Amber (dark) / Violet (light) — buttons, active states        |
| Accent hover   | `#c49a1a` | `#4a3db0`  |                                                               |
| Accent text    | `#e8b84b` | `#3d319a`  | Colored text — passes WCAG AA in both modes                   |
| On accent      | `#0f0e17` | `#ffffff`  | Text ON accent button — dark on amber, white on violet        |
| Brand          | `#e8b84b` | `#c49a1a`  | Amber — ornaments, dividers only (not the logo mark)          |
| Text           | `#f0eef8` | `#0f0e17`  |                                                               |
| Text muted     | `#a8a2cc` | `#524d80`  |                                                               |
| Text faint     | `#524d80` | `#7b75a8`  | Décoratif uniquement — ne pas utiliser pour contenu essentiel |

**Typography:** Outfit 400/500/600/700/800 (`font-display` + `font-body`) · JetBrains Mono
400/500/600 (`font-mono`) · Self-hosted, `font-display: optional`

**Line heights:** paired to type scale — xs/sm/lg `1.5` · base `1.6` · xl `1.4` · 2xl `1.3` · 3xl
`1.2` · 4xl `1.1`

**Letter spacing:** `tracking-tight` `-0.02em` (headings) · `tracking-normal` `0` · `tracking-wide`
`0.04em` (labels)

---

## Semantic Token Names (`packages/tokens`)

```
bg · surface · surface-raised · surface-hover · border · border-subtle · border-interactive · border-focus
text · text-muted · text-faint
accent · accent-hover · accent-subtle · accent-border · accent-text · on-accent · brand
mtg-white · mtg-blue · mtg-black · mtg-red · mtg-green · mtg-colorless · mtg-multi
mtg-white-edge · mtg-blue-edge · mtg-black-edge · mtg-red-edge · mtg-green-edge · mtg-colorless-edge
rarity-common · rarity-uncommon · rarity-rare · rarity-mythic
rarity-common-fg · rarity-uncommon-fg · rarity-rare-fg · rarity-mythic-fg
error · error-subtle · error-text
success · success-subtle · success-text
warning · warning-subtle · warning-text
info · info-subtle · info-text
shadow-popover · shadow-card · shadow-overlay · shadow-accent · shadow-sm · shadow-md · shadow-lg
z-base · z-raised · z-dropdown · z-sticky · z-overlay · z-modal · z-toast · z-tooltip
radius-interactive · radius-surface · radius-modal · radius-badge · radius-stamp
```

> **Dimensions (control heights, icon sizes) are not tokens.** They live in shared cva maps
> (`CONTROL_HEIGHT` / `CONTROL_SQUARE` / `ICON_SIZE` / `ICON_IN_CONTROL` / `ICON_INLINE`) in
> `packages/web-ui/src/lib/sizing/`, built on Tailwind's spacing scale. See ADR-0017, ADR-0021.

> **Additional design-system CSS** in `layout.css`: `opacity-disabled` (Tailwind `@utility` for
> disabled state — WCAG 1.4.3 exemption, `opacity: 0.38`). In `mtg.css`: `--shadow-pip` CSS variable
> (inner-bevel on mana pips — not a Tailwind utility, used as `[box-shadow:var(--shadow-pip)]`).

> `info` ≠ `mtg-blue` — neutral UI state vs MTG color identity, never substitute one for the other.

---

## Token Architecture (`packages/tokens`)

```
web/
  tokens.css     → master @import — single file to import in apps
  colors.css     → :root · .dark · @theme inline (semantic colours + shadows)
  mtg.css        → @theme MTG colors (WUBRG + rarity + foregrounds)
  typography.css → @theme font families, type scale, line-height, tracking
  layout.css     → @theme semantic radius roles, z-index (no size tokens — see ADR-0017)
  motion.css     → @theme durations, easings + @media prefers-reduced-motion
```

Tailwind v4 reads `@theme` and generates utility classes automatically — no JS preset.

---

## Motion System

| Mode             | Durée     | Easing        | Usage                                            |
| ---------------- | --------- | ------------- | ------------------------------------------------ |
| Micro (A)        | 50–200ms  | `ease-out`    | hover, focus, toggle, click feedback             |
| Moments clés (B) | 300–500ms | `ease-spring` | modal, drawer, ajout de carte, ouverture builder |
| Navigation       | 300ms     | `ease-in-out` | transitions de route                             |

---

## Non-Negotiable Rules

| Rule                                                                                         | Why                                                                                                                                                                                      |
| -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Semantic tokens only — never hardcoded hex                                                   | Theming, consistency, single source of truth                                                                                                                                             |
| Mana symbols via inline SVG paths (mana-font) + `mtg-*` pip backgrounds — never bare circles | Canonical MTG glyphs, tree-shakeable, no font load. `ManaIcon` → `ManaSymbol` → `ManaCost`                                                                                               |
| Theme via `.dark` on `<html>`, not `dark:` variant                                           | Runtime switching, no class proliferation in JSX                                                                                                                                         |
| MTG tokens separate from semantic tokens                                                     | `mtg-red` ≠ `error` — different semantic meaning                                                                                                                                         |
| `on-accent` is mode-specific — dark on amber, white on violet                                | Contrast-driven: white on `#e8b84b` = 1.8:1 (fails); dark on `#5b4fcf` = 1.1:1 (fails)                                                                                                   |
| `brand` (amber) is for ornaments only — never the logo mark                                  | Logo mark uses `accent` (amber dark / violet light) — theme-adaptive, coherent with halo color                                                                                           |
| `brand` text fails AA in light mode                                                          | Dark mode is fine (9.8:1) but light mode fails — treat like `text-faint`, never for readable content                                                                                     |
| `text-faint` for decoration only                                                             | 2.5:1 ratio — fails AA for readable content                                                                                                                                              |
| Raw Tailwind type classes never in feature JSX                                               | Encapsulated in `<Heading>`, `<Text>`, `<Eyebrow>` and form `<FieldLabel>`                                                                                                               |
| Semantic radius tokens in components — never raw values                                      | `radius-interactive` / `radius-surface` / `radius-modal` / `radius-badge` / `radius-stamp` — one rule per context, no drift                                                              |
| Design system section required in Storybook                                                  | Living style guide, always in sync with tokens                                                                                                                                           |
| Dimensions = cva map (`CONTROL_HEIGHT` / `CONTROL_SQUARE` / `ICON_SIZE`), never CSS tokens   | Tailwind v4 has no `--size-*` namespace; `--spacing-*` would leak to `p-*`/`gap-*`; Tailwind's spacing scale already is the dimension token system                                       |
| Icon size derived from the parent component's `size` variant — never set by the caller       | Three-table system: `ICON_IN_CONTROL` (square controls), `ICON_INLINE` (icon+label), `ICON_SIZE` (self-rendered). Escape hatch: explicit `className="size-X"` on the icon. See ADR-0021. |

---

## Vocabulary: tags and chips

| Word        | Is                                                      | Size     | Component         |
| ----------- | ------------------------------------------------------- | -------- | ----------------- |
| tag         | a label the user puts on a card or deck (`CardTag`)     | 20/24    | `Tag`             |
| value chip  | one chosen value inside a field                         | 24/28/32 | `Chip`            |
| filter chip | one active filter above the results, `Criterion: Value` | 32/36/44 | `FilterChip`      |
| suggestion  | a value offered under a field, added in one click       | 32/36/44 | `SuggestionChips` |
| label       | a field's text, never a pill                            | —        | `FieldLabel`      |

## Search contexts and delivery scope

| Context                 | Current status and pattern                                                                                                       |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Card exploration        | Reviewed page `/cards`: composed desktop search/filter field; one mobile filter action opening a sheet.                          |
| Filtering another list  | Keep its query local to that screen and reuse reviewed search/filter compositions.                                               |
| Global header spotlight | Deferred beyond the current Build a deck milestone. The grouped card/deck/collection proposal is not part of the current header. |
| Adding a card to a deck | Future workflow. Validate its design before treating the earlier slide-over sketch as accepted.                                  |

## Navigation patterns

- **Desktop:** persistent rail from 768px, supporting expanded/folded state and desktop focus mode.
  The server seeds the initial shape and fold from cookies. The current top bar is 48px.
- **Mobile:** floating bottom navigation with icons **and visible labels**. Render live destinations
  from NAV_ITEMS; do not target a fixed four/five-item layout. The current top bar is 56px, with
  brand and account access. Focus mode is desktop-only.
- Dashboard and Cards are current destinations. Theme/language actions live in the account menu.
  Page search stays with the card browser.

See the [handoff](./card-browser-implementation.md) for responsive search and the executable
AppShell for the frame. The earlier shell exploration records its historical review.

---

## Full Documentation

- [identity.md](./identity.md) — full palette, typography scale, MTG touches
- [decisions.md](./decisions.md) — all design decisions with rationale
- [screens/](./screens/) — ASCII mocks: auth, deck-list, deck-builder, collection, card-search,
  card-detail, settings
- [ADR-0015](../adr/0015-design-system-architecture.md) — architectural decisions (tokens, theming,
  Keyrune, no-Figma)
- [ADR-0017](../adr/0017-packages-tokens-architecture.md) — implémentation de `packages/tokens`
  (valeurs finales, hiérarchie, motion, contraste)

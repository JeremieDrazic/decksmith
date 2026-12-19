# Decksmith — Design System

_Created: 2026-03-30_

---

## Overview

Decksmith's design is **craft-first, not SaaS-first**. The visual identity draws from the tactile
world of physical Magic: The Gathering cards — warm materials, amber lighting, depth — not from the
flat corporate palettes of productivity tools.

The design system lives entirely in code:

```
Spec → existing tokens and components → Storybook screen → visual review → reuse decisions
```

No Figma. Tokens are the single source of truth. Storybook replaces Figma for visual iteration.

---

## Files

### Identity & Architecture

- [component-reuse.md](./component-reuse.md) — How to reuse, extend, promote and retire UI
- [card-browser-implementation.md](./card-browser-implementation.md) — Reviewed UI, API gaps and
  implementation guidance for agents
- [card-browser-exploration.md](./card-browser-exploration.md) — Current card browser and reuse
  candidates

- [identity.md](./identity.md) — Visual identity: palette, typography, navigation, MTG touches
- [decisions.md](./decisions.md) — Design decisions log (date, decision, rationale, alternatives)

### Reviewed reference and maturity

Start implementation with the handoff and Storybook **Screens / Card browser**. The **Patterns**
index maps reusable compositions and their owners. Component mechanics live in public web-ui
exports; prototype controllers and fixtures remain local review tools.

SearchableSelect has a dedicated **Components / UI / SearchableSelect** page with anatomy, API,
usage limits and state examples. The form-control guide compares its boundaries with Input, Select,
NumberField and InputGroup. A working component is not automatically stable; use the maturity
criteria in ADR-0019.

### Screens

| Screen                            | File                                                 |
| --------------------------------- | ---------------------------------------------------- |
| Login / Register / Reset password | [screens/auth.md](./screens/auth.md)                 |
| Deck list                         | [screens/deck-list.md](./screens/deck-list.md)       |
| Deck builder                      | [screens/deck-builder.md](./screens/deck-builder.md) |
| Collection                        | [screens/collection.md](./screens/collection.md)     |
| Card search                       | [screens/card-search.md](./screens/card-search.md)   |
| Card detail                       | [screens/card-detail.md](./screens/card-detail.md)   |
| Settings                          | [screens/settings.md](./screens/settings.md)         |

These files contain early sketches and future product context. Card search/detail link to the
current reviewed reference. Other sketches require their own visual review before production work;
they do not establish accepted layouts or completed features.

---

## Quick Reference

**Brand accent:** `#e8b84b` (amber) **Dark background:** `#0f0e17` (warm purple-black) **Light
background:** `#f1eff6` (lavender off-white) **Font:** Outfit (display + body) · JetBrains Mono
(stats, prices) **Icons:** Lucide React (UI) · mana-font (MTG mana symbols) **Theme switching:** CSS
custom properties + `.dark` class on `<html>`

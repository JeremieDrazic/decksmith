# ADR-0019: `packages/web-ui` — Component Architecture and Definition of Done

**Last Updated:** 2026-12-14 **Status:** Active **Context:** Decksmith

---

## Context

Before scaffolding `packages/web-ui`, Session C (Phase 4.0.5) aligned on what a "complete component"
means and how the package should be structured. Without this alignment, components are judged
inconsistently and the boundary between shared UI and app-specific code drifts.

---

## Current Decision

### 1. Package Structure

```
packages/web-ui/src/
  ui/             → General controls and compositions (Button, Drawer, ResponsiveMenu)
  mtg/            → Magic presentation (ManaSymbol, ManaCost, RarityBadge)
  typography/     → Semantic type components (Heading, Text)
  brand/          → Brand assets and components
  design-system/  → Foundation stories
  index.ts        → Public package exports
```

Colocate the implementation, types, stories, tests and component documentation with their owner. In
`apps/web/src`, shared app-specific UI lives in `components/`, routes and loaders in `routes/` and
isolated screen explorations in `prototypes/`. Storybook composition guides live under
`apps/storybook/stories/patterns/`.

### 2. The `packages/web-ui` vs `apps/web` Boundary

**Rule:** A component belongs in `packages/web-ui` if and only if it is **prop-driven and
app-agnostic** — it could be used in another React app without modification.

**Mental test:** _"Could this component be used in another React app without changing anything?"_
Yes → `packages/web-ui`. No → `apps/web/src/components/`.

Components in `packages/web-ui` **never** import from:

- TanStack Router (no `useNavigate`, `<Link>` with app routes)
- TanStack Query hooks (no `useUser`, `useDecks`)
- Zustand store
- `packages/api-client`
- `apps/api`

For example, `ManaSymbol` belongs in `packages/web-ui/src/mtg/` because it renders supplied values.
`AccountMenu` belongs in `apps/web/src/components/shell/` because it supplies application actions to
the reusable `ResponsiveMenu`.

### 3. Component lifecycle {#component-lifecycle}

<!-- reuse:start -->

**Before a screen**, inventory the closest working examples in Components, Patterns and Screens.
Check public exports and identify the user task, the common behavior and what varies by context.

**During iteration**, fix a shared defect at its source as soon as one real use exposes it. Keep
experimental layout, fixture state and navigation with the prototype. Document useful compositions
as patterns while their shared API is still uncertain.

**At visual review**, record one decision per need before moving to the next journey.

| Decision   | When to use it                                                                                                                                                                                                          |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Reuse      | An existing component already covers the behavior. Compose its public parts.                                                                                                                                            |
| Extend     | The behavior belongs to an existing component. Review affected callers and cover the change with stories and tests.                                                                                                     |
| Keep local | The need is specific to one screen or the common behavior is still uncertain. Record a working example.                                                                                                                 |
| Promote    | Three distinct real contexts share a contract. Extract the common behavior and migrate callers. App-independent presentation enters `packages/web-ui` at v1. Shared app workflows belong in `apps/web/src/components/`. |
| Retire     | Identify a replacement. Migrate consumers, stories, tests and documentation. Check remaining references before removing old props, variants or exports.                                                                 |

**Rule of three.** Count distinct uses of the same interaction. Themes, breakpoints, variants and
stories of one use count once. Planned screens provide hypotheses. The rule applies to new shared
abstractions. It never delays a correction to an existing control.

Record evidence, ownership and the next step. Keep shared mechanics in component tests and user
outcomes in screen stories. Validate in context before marking a candidate as adopted.
<!-- reuse:end -->

See the [review template](../design/component-reuse.md) and
[screen workflow](./0015-design-system-architecture.md#screen-design-in-storybook). The **Patterns /
Start here** page reads the marked passage above directly from this file.

### 4. Definition of Done — Two Levels

#### v1 — Utilisable

A component reaches v1 when it is safe to use in the app. It is not yet considered stable.

- [ ] Functional — all main use cases work
- [ ] Colocated coverage follows the [testing rules](../agents/testing.md) in the same session
- [ ] TypeScript strict — explicit props, no `any`
- [ ] JSDoc on the component export and non-obvious props
- [ ] Semantic tokens only — no hardcoded values
- [ ] Every variant and state has a Story (default, hover, focus, disabled, error, loading…)
- [ ] Keyboard navigable (usable without mouse)
- [ ] Storybook `@storybook/addon-a11y` — 0 violations

#### Complet — Stable

All v1 criteria, plus:

- [ ] Play functions on key interactions
- [ ] Dark + light mode verified in Storybook
- [ ] `ComponentName.mdx` — anatomy diagram, API table, dos/don'ts, accessibility notes
- [ ] `a11y-reviewer` agent run — 0 violations
- [ ] Motion tokens used for all transitions — never arbitrary durations
- [ ] Error and loading states covered where applicable

> A component is promoted to `packages/web-ui` when it reaches v1. It is considered _stable_ when it
> is complete. Development on the app is never blocked waiting for component perfection.

### 5. Storybook MDX Documentation Structure

Each component's `.mdx` file follows this structure:

```mdx
# ComponentName

Brief description — what it is and when to use it.

## Anatomy

<Anatomy>
  <ComponentName ...props />
  <Anatomy.Label target="root">Root — semantic token usage</Anatomy.Label>
  <Anatomy.Label target="label">Label — typography token</Anatomy.Label>
</Anatomy>

## API

<ArgTypes />

## Dos and Don'ts

| Do                                                   | Don't                                      |
| ---------------------------------------------------- | ------------------------------------------ |
| Use `<Button variant="primary">` for the main action | Don't put two primary buttons side by side |
| Use `on-accent` text on amber buttons                | Don't use white text on amber — fails WCAG |

## Accessibility

Notes on keyboard interaction, ARIA roles, focus management.

## Related

Links to related components.
```

The `<Anatomy>` component is a Storybook-only utility (`.storybook/components/Anatomy.tsx`) that
renders the real component with floating annotation labels. It is never imported in `apps/web`.

### 6. Code Comments Policy

Two distinct levels — not to be confused:

- **JSDoc** (required on exports): describes the component's purpose, props, and any non-obvious
  behaviour. This is the API documentation.
- **Inline comments** (only when the WHY is non-obvious): a hidden constraint, a workaround for a
  specific bug, behaviour that would surprise a reader. If removing the comment wouldn't confuse a
  future reader, don't write it.

Do not comment _what_ code does — well-named identifiers already do that.

---

## Rationale

**Why separate UI and MTG families.** General controls carry interaction conventions. The MTG family
combines those foundations with Magic symbols and visual conventions. Both families expose
presentation through props and can be exercised outside the application.

**Why `typography/` is separate:** `<Heading>`, `<Text>`, and `<Eyebrow>` are not UI components in
the traditional sense — they are contracts on the type scale. A `<Heading as="h2" size="2xl">`
encodes "text-2xl, font-700, tracking-tight" in a single token. Separating them signals that raw
Tailwind type classes are never used directly in feature JSX.

**Why the prop-driven boundary matters:** It mirrors the architectural rule already in place for
packages (ADR-0005): packages don't reach into each other's concerns. A UI component that imports a
routing hook is no longer a UI component — it is a feature. Keeping this boundary makes
`packages/web-ui` independently testable and reusable.

**Why two levels of done:** A checklist with 12 required items before a component can be used
creates a bottleneck — nothing ships while components are being perfected. v1 sets a safe minimum;
"complete" sets the quality bar for stability. Components earn stability through use, not before.

---

## Trade-offs

**Benefits:**

- Clear ownership boundary — no ambiguity about where a component lives
- `packages/web-ui` is independently testable (no app coupling)
- Two-level done prevents both under-engineering and over-engineering
- MDX anatomy pattern produces living, always-accurate documentation

**Costs:**

- The `<Anatomy>` component must be built as a Storybook utility before docs can use it
- The prop-driven rule sometimes requires extracting data-fetching to a parent — slightly more
  wiring per feature

**Risks:**

- Boundary erosion over time (adding a routing import "just this once")
  - **Mitigation:** `domain-reviewer` agent pattern applied to `packages/web-ui` — any import from
    router/query/store in the package is a red flag to catch in review

---

## Evolution History

### 2026-12-14: Component lifecycle and composition guides

Clarified the three-context rule, the distinction between shared fixes and new abstractions, and the
migration sequence for retiring UI. Added the Patterns catalogue and aligned the package map with
the existing UI and MTG families. The v1 and stable levels remain in force.

### 2026-06-08: Initial decision

- Validated during Session C (Phase 4.0.5)
- Key decisions: prop-driven boundary rule, two-level done, rule of three for component creation,
  MDX anatomy pattern, `typography/` separation, JSDoc vs inline comment policy

---

## References

- [ADR-0005: Package Boundaries](./0005-package-boundaries-and-dependency-graph.md)
- [ADR-0006: Testing Strategy — Storybook](./0006-testing-strategy-with-vitest.md)
- [ADR-0017: packages/tokens Architecture](./0017-packages-tokens-architecture.md)
- [ADR-0018: Frontend Library Stack](./0018-frontend-library-stack.md)

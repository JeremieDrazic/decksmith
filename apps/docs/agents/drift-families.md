# Drift families

Nobody can list every way agent-written code drifts. But the drifts fall into a small number of
**families**, and each family is caught by a mechanism that does not need to know in advance which
case will happen (#143 §2–§3).

This file is two things:

1. The **reviewers' reading grid** — the lens a cross-review reads a diff through (§2 cross-review:
   an agent's PR is reviewed by the other agent before it reaches Jérémie).
2. The **place every new incident is filed** — when a drift is caught in review, it becomes a rule
   in the same PR (in the linter or `pnpm review` if a machine can see it, otherwise in a pitfall
   file), and the case is recorded here under its family. A rule with no incident behind it is a
   speculation; a drift with no rule after it will happen again (§2 the learning loop).

---

## The families

| Family                  | Looks like                                                                        | Caught by                                             |
| ----------------------- | --------------------------------------------------------------------------------- | ----------------------------------------------------- |
| The wrong tool          | JS where CSS works, state where a derived value works, an abstraction for one use | Decision ladder, effects rule, review                 |
| Reinvention             | A new component or util beside one that exists                                    | Duplication check (jscpd), reference examples, review |
| Defensive noise         | A `catch` that swallows, `as`, `!`, `any`, fallbacks hiding a bug                 | Type-aware lint, `no-explicit-any`, review            |
| Dead code               | Unused exports, leftovers of an attempt, comments restating the line              | Knip, review                                          |
| Tests that test nothing | Asserting the mock, or what the story already shows                               | Review (testing rules), real-DB tests for services    |
| Inconsistency           | A different pattern from the neighbouring file for the same job                   | Reference examples, `pnpm ds:ratchet`, review         |
| Scope creep             | Unrelated files changed, a refactor inside a feature                              | Diff check (`pnpm review`: size, spread)              |
| Forgotten states        | No loading, empty or error state                                                  | Stories for every state, review                       |
| Silent dependencies     | A package added without a decision                                                | Knip, `pnpm review`                                   |
| Crossed boundaries      | Prisma in the web app, business logic in a route                                  | Architecture walls (`pnpm walls:prove`)               |
| Wasted renders          | A click that renders components showing nothing new                               | Re-render rules, a Profiler measure in the PR, review |
| Slow by design          | A request that reads a whole table, asks the database twice, or reopens its line  | Backend performance rules, pages counted in the PR    |

The mechanisms:

- **Architecture walls** — `no-restricted-imports` per zone in `.oxlintrc.json`, proven by
  `pnpm walls:prove` (ADR-0005, #143 §1).
- **Decision ladder + effects rule** — `coding-rules.md` § Effects; `pnpm effects:ratchet` holds
  every effect in a named `use-*` hook at a frozen budget (#143 §3).
- **Design-system overrides ratchet** — `pnpm ds:ratchet` refuses a `className` on a DS primitive
  whose look the DS owns (`ToggleGroupItem`, `Toggle`, `FieldLabel`, `FieldLegend`) in `apps/web`;
  the few older ones are listed with their reason and may only shrink.
- **React Compiler ratchet** — `pnpm compiler:ratchet` fails when the compiler skips a component or
  hook, which it otherwise does without a word; the known skips are listed with their reason and may
  only shrink (ADR-0037).
- **Reference examples** — one exemplary file per kind of thing, in `references.md`. Agents imitate
  the code around them; pointing them at the model prevents more drift than any list of rules.
- **Generic tools** — type-aware lint, Knip (dead code), jscpd (duplication ratchet), the size
  ratchets (lines/function, lines/file, depth, params). They catch whole families without a list
  (#143 §2).
- **`pnpm review`** — the pre-PR diff check: size, new file without a test, new component without a
  story, dependencies added, spread across packages (#143 §2).
- **`pnpm verify`** — the one command equal to CI, so a drift a machine can see never reaches the
  review (#143 §4).
- **Review** — the human (and cross-agent) read for what no machine can see: a test that asserts the
  mock, a pattern that does not match its neighbour, a missing empty state.

---

## Recorded incidents

### Slow by design — fast on a laptop, seconds in production (2027-01-02)

**What happened:** on `/cards` in production the edition list took 2.6 to 12 s, a search on one
edition 4 to 11 s, and nearly every click paid 130 to 450 ms to reopen a database connection. Each
was fast locally and every check was green. The causes were ordinary: an aggregate over a whole
table on each request, a filter with `ORDER BY … LIMIT` that walked every row, two queries where one
does, a pool left on its default idle timeout. All were found in production, one symptom at a time.

**The rule it became:** [backend-performance.md](./backend-performance.md): count the round trips,
judge a query by the pages it reads, try a filter with its worst values, let the sync compute what
only the sync changes, keep connections open, a cache last, and measure in production split by the
pause before the request. Each incident is filed in `context/pitfalls/supabase.md`.

### The wrong tool — an effect doing CSS's job (2026-12, #143)

**What happened:** Codex reached for a `useEffect` to do what a few lines of CSS already did. The
code was plausible, the checks were green, and it was the wrong tool — an effect synchronising
nothing outside React.

**The rule it became:** the decision ladder in `coding-rules.md` (HTML/CSS → a value derived during
render → an event handler → an effect last, only to sync with something outside React), effects
confined to named `use-*` hooks, and `pnpm effects:ratchet` freezing the count. Filed in
`context/pitfalls/frontend.md` as well.

### Wasted renders — one filter click rendered the whole page twice (2026-12-31)

**What happened:** on `/cards`, picking an edition took a visible moment before its chip appeared.
Jérémie reported it; the first answer blamed the development build, and he refused it. Counting the
renders showed about 1,300 component renders per pick: the whole page once for the URL change and
once more when the results arrived. Four causes stacked up. The authenticated layout re-rendered the
app shell on every search-param change (the router handed it a new, identical object). The edition
picker rebuilt its 1,000 options on each render. The route built a new filter object and new
handlers on each render, so nothing below could skip. And no subtree was memoised, so the result
tiles rendered again with the same data.

**The rule it became:** `coding-rules.md` § Re-renders (subscribe to what you read, build a list
once per input, stable handlers from the owner of the state, small components with narrow props,
measure before saying it is done), then § Connected components and § Building a screen once the
first fixes proved not to be enough. The router runs with `defaultStructuralSharing: true` and the
React Compiler writes the memoisation (ADR-0037). **The machine rule** is a render budget: a journey
counts the renders of three filter changes on `/cards` and CI fails above their ceilings
(`apps/e2e/tests/render-budget.spec.ts`). A linter cannot see a wasted render; a count can. Filed in
`context/pitfalls/frontend.md` with the way to count renders and what is left.

### Inconsistency — the same control patched differently in one panel (2026-12-29)

**What happened:** in the `/cards` filter panel the mana-value toggles carried a local
`border-border-interactive … font-bold` patch and the filter labels a local `variant="body"`, while
the keyword operator used the plain DS `ToggleGroup`. Two toggle groups and two label styles sat
side by side; Jérémie spotted it ("it looks nothing like the DS ToggleGroup").

**The rule it became:** design-rules.md — a call site never restyles a DS primitive; a missing look
becomes a variant of the primitive. `pnpm ds:ratchet` (in `pnpm verify`) refuses a `className` on
`ToggleGroupItem` / `Toggle` / `FieldLabel` / `FieldLegend` in `apps/web`, the three older
exceptions listed with their reason and only allowed to shrink. A new exception needs Jérémie's
approval.

### Forgotten states — accessible behavior outside the happy path (2026-12, #163)

**What happened:** loading card details still exposed real legalities and an active expander; mobile
history cancellation lost its return target; a localized rarity tag announced both its French label
and an English decorative glyph. SearchableSelect also let Escape clear the displayed text after its
popup closed while retaining a different committed value. Dismissing an invalid live price range
also left zero results after hiding its error explanation.

**The rule it became:** cover loading inertness, dismissal versus selection, decorative domain
glyphs and closed-popup keys in interaction stories. Keep live regions mounted; invalid price-range
dismissal restores the opening range while preserving other valid live filters. The detail/history,
RarityBadge, SearchableSelect and invalid-range dismissal regression stories prove these cases;
direct composition stories supplement the screen journeys. No effect or fallback was added to mask
them.

### Inconsistency — floating choices behind a modal backdrop (2026-12, #163)

**What happened:** a menu or popover opened inside Dialog/Drawer was in the DOM and accessibility
tree, but its portal layer let the backdrop intercept pointer input.

**The rule it became:** inherit the enclosing modal layer through the private ModalLayerContext,
rather than raising all floating controls globally. InsideDialog/InsideDrawer stories prove actual
pointer hit testing, actions, Escape and focus return. The scope and rationale are recorded in
`context/pitfalls/frontend.md`.

### Inconsistency — field parts used as standalone typography (2026-12, #163)

**What happened:** after #166 moved Field to Base UI, orphan FieldDescription elements crashed the
filter sheet. Separately, historical shell/search sketches contradicted the reviewed layout and
Storybook MDX rendered three pipe tables as raw text.

**The rule it became:** Field parts belong to a logical Field; section help uses Text. The current
screen stories and implementation handoff govern the accepted layout; historical proposals keep
their planning status. Inspect rendered MDX as well as running the build. The filter/property
stories and `context/pitfalls/frontend.md` keep these findings reproducible; design authority and
component ownership are linked from DESIGN and the reuse guide.

### Inconsistency — different TypeScript ownership for app stories (2026-12, #163)

**What happened:** app stories are excluded from the web app's TypeScript project and checked by
Storybook's project. Four expressions using screen-fixture metadata failed isolated Linux lint
without prebuilt package outputs, although warm local lint and Storybook's own typecheck passed.

**The rule it became:** use deliberate component examples and independent expected accessible names.
Verify Storybook's TypeScript project and cold lint, not only a workspace with compiled outputs.
These story expectations now pass both; the concrete cold/warm distinction is recorded in
`context/pitfalls/frontend.md`.

### Inconsistency — reviewer prompts prescribing a retired stack (2026-12, #163)

**What happened:** the handoff's canonical design rules used Base UI, semantic theme tokens and
TanStack Start, while older Claude reviewer prompts still prescribed Radix, JSX dark variants and a
client-only SPA. Those prompts could have recommended changes against the accepted design.

**The rule it became:** reviewer prompts now point to the authoritative agent/design/reference files
and describe the actual runtime and component foundations. They must read the screen handoff before
treating a prototype or historical sketch as a production requirement. Fix the contradictory prompt
at its source instead of duplicating a second set of design policy in each role.

### Forgotten states — warm typecheck hid invalid story options (2026-12, #163)

**What happened:** a regression story used Playwright's `exact` option with Testing Library. Its
browser interactions passed, but cold CI rejected the types. Local verification had replayed a
successful Storybook typecheck because the changed web story lived outside Turbo's default package
inputs.

**The rule it became:** the Storybook typecheck task is uncached until its input graph covers all
cross-package sources. Use the actual imported test API's options and require the TypeScript check
as well as interaction tests. The concrete incident and cache boundary are recorded in frontend
pitfalls; no TypeScript rule was relaxed.

### Inconsistency — a control's text size hardcoded instead of shared (2026-12)

**What happened:** `SearchableMultiSelect` hardcoded `text-sm` for every size in its own per-size
scale map, while `Select`, `SearchableSelect`, `InputGroup` and `NumberField` take their text size
from `FIELD_CONTROL.sizes` (`sm → text-xs`). In the `/cards` filter panel — one `size` for every
control — the two multi-selects (Edition, Keyword) read a size larger than every neighbouring
Select. Jérémie caught it by eye in the drawer.

**The rule it became:** a control's text size (and the size of inline icons without an explicit
`size-*`) comes from the shared `CONTROL_TEXT` in `lib/sizing`, which `FIELD_CONTROL` composes —
never a `text-*` literal on a trigger, input or chip. Recorded in `design-rules.md` ("one `size` is
one text size too"). No machine rule: a className literal cannot be linted (the same reason
`var(--…)` stays prose), so it lives as that rule plus this entry and the shared `CONTROL_TEXT`
source.

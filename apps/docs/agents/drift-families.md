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
| Inconsistency           | A different pattern from the neighbouring file for the same job                   | Reference examples, review                            |
| Scope creep             | Unrelated files changed, a refactor inside a feature                              | Diff check (`pnpm review`: size, spread)              |
| Forgotten states        | No loading, empty or error state                                                  | Stories for every state, review                       |
| Silent dependencies     | A package added without a decision                                                | Knip, `pnpm review`                                   |
| Crossed boundaries      | Prisma in the web app, business logic in a route                                  | Architecture walls (`pnpm walls:prove`)               |

The mechanisms:

- **Architecture walls** — `no-restricted-imports` per zone in `.oxlintrc.json`, proven by
  `pnpm walls:prove` (ADR-0005, #143 §1).
- **Decision ladder + effects rule** — `coding-rules.md` § Effects; `pnpm effects:ratchet` holds
  every effect in a named `use-*` hook at a frozen budget (#143 §3).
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

### The wrong tool — an effect doing CSS's job (2026-12, #143)

**What happened:** Codex reached for a `useEffect` to do what a few lines of CSS already did. The
code was plausible, the checks were green, and it was the wrong tool — an effect synchronising
nothing outside React.

**The rule it became:** the decision ladder in `coding-rules.md` (HTML/CSS → a value derived during
render → an event handler → an effect last, only to sync with something outside React), effects
confined to named `use-*` hooks, and `pnpm effects:ratchet` freezing the count. Filed in
`context/pitfalls/frontend.md` as well.

_This is the first entry. Each drift caught in review is added below, under its family, with the
incident that caused it and the rule it became._

### Inconsistency — assuming a shared primitive renders children (2026-12, foil lab)

`Checkbox` supplies its own indicator, so caller-supplied label children disappeared. The fix uses
its existing Field/FieldLabel composition. The accessible-name and pointer/Space story catches
regression. The explicit pitfall is in `context/pitfalls/frontend.md`. The same review caught a
remembered artist credit; reference-image attribution must be verified for the exact printing.

### Forgotten states — boundary-local failure with parent loading (2026-12, foil lab)

An error boundary caught a failed renderer while the parent continued announcing loading and hiding
its static image. The boundary now reports failure to the state owner, and a thrown-renderer test
proves one error status and the static fallback. The frontend pitfall records this rule; material
stories also await successful rendering and reject the failure callback.

### Forgotten states — resources before successful mounting (2026-12, card viewer)

Review caught shared texture disposal and then pending-cache retention before a material mounted. An
owned lifecycle hook replaces the cache, tested for loading/error/early-close and two consumers. The
frontend pitfall records the rule; the effect budget deliberately grows by one.

### Inconsistency — assumed update and wire contracts (2026-12, card viewer)

Creation defaults leaked into a partial viewer-preference PATCH; the actual HTTP-schema regression
now proves omitted fields stay omitted. Real card details also exposed provider-key price JSON that
was merely cast to a different DTO. Explicit boundary mapping and a stored-shape HTTP regression
replace that assumption. TypeScript/Fastify pitfalls record both. Browser journeys additionally
caught a missing PATCH CORS method, now covered by a preflight test.

### Defensive noise — inherited keys classified as known metadata (2026-12, card viewer)

A Record treatment lookup accepted Object.prototype names. Own-property checks and inherited-name
regressions now enforce the intended whitelist; the TypeScript pitfall records the incident.

### Forgotten states — hydrated success hiding failed SSR (2026-12, card viewer)

The production browser displayed working UI after React recovered failed server boundaries. Nitro
bundled React while a vendored store shim required a separate runtime copy. Explicit React externals
now preserve one server instance; the assembled card journey asserts no page errors. The frontend
pitfall and ADR-0027 evolution record the packaging constraint.

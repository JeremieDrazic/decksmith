# Development Workflow

Orchestration guide for every type of task in Decksmith. Follow these sequences to ensure docs,
tests, and reviews stay in sync with the code.

---

## Every Session

### Start

```
/session.start
```

Outputs a briefing: where we are, what's next, any blockers + outdated deps.

### End

```
/session.end
```

Updates ROADMAP, project-state, decisions-log, suggests commit message. Includes a retention check
(2–3 questions on concepts introduced — see the collab retro 2026-07-25).

---

## Reviewers before every PR

First run **`pnpm verify`** (the one command equal to CI — see
[delivering.md](../apps/docs/agents/delivering.md)) and **`pnpm review`** (the pre-PR diff check).
Then run the reviewers matching what the diff touched before handing the PR to Jérémie:

| Diff touches                    | Reviewers                                                          |
| ------------------------------- | ------------------------------------------------------------------ |
| `apps/api`, `packages/services` | `api-reviewer`, `test-writer`                                      |
| `packages/domain`               | `domain-reviewer`, `test-writer`                                   |
| Prisma schema                   | `db-reviewer`                                                      |
| A component or a screen         | `frontend-reviewer`, `ui-reviewer`, `a11y-reviewer`, `ux-reviewer` |
| CI, Docker, env                 | `devops-reviewer`                                                  |

Findings are fixed or listed in the PR; opinions go to Jérémie. `cto-advisor` stays on demand,
before a structural decision.

**Cross-review (#143 §2).** A PR opened by one agent is read by the other before it reaches Jérémie:
Codex's PRs go through Claude Code's reviewers above, and the reverse when useful. The review reads
the diff against [drift-families.md](../apps/docs/agents/drift-families.md) — the reviewers' reading
grid. Every drift caught becomes a rule in the same PR (linter or `pnpm review` if a machine can see
it, otherwise a pitfall file) and is filed under its family there.

---

## Starting a New API Module

1. Read the relevant spec in `apps/docs/specs/<feature>.md`
2. `/module.scaffold <name>` — generates routes + mapper, registers in v1-routes
3. Write domain logic in `packages/domain` if needed
4. Tests are written in the same session as the implementation (CLAUDE.md testing rule)
5. Reviewers matching the diff (see above)
6. `/roadmap.update` when done

---

## Starting a New UI Feature

1. Read the relevant spec in `apps/docs/specs/<feature>.md`
2. `/cto-advisor` if architecture is unclear before starting
3. Build components using `packages/web-ui` base components
4. Storybook stories + Vitest tests written with the implementation
5. Reviewers matching the diff (see above)
6. `/roadmap.update` when done

---

## After a Prisma Schema Change

1. `db-reviewer` — validates cascade rules, indexes, naming conventions
2. Run `pnpm --filter @decksmith/db db:generate`
3. Update seed script if new models are added
4. Update `apps/docs/context/decisions-log.md` if it's a structural change
5. If significant → `/adr.create` or `/adr.update`

---

## Adding a New Dependency

- **Significant** (Redis, BullMQ, Three.js, Expo, major framework): `/adr.create` first
- **Minor utility**: add to `apps/docs/context/decisions-log.md`
- Always use the pnpm catalog for shared deps: `pnpm-workspace.yaml`
- Never add silently

---

## After a CI/CD or Config Change

`devops-reviewer` — validates secrets, versions, cache, concurrency, `.env.example`

---

## Spec Drift Detected

```
/spec.sync
```

Compares the spec doc to the actual implementation, flags gaps, proposes updates.

---

## Architecture Question

```
/cto-advisor
```

On-demand before any major decision. Returns recommendation + trade-offs + ADR suggestion. Does not
implement — advises.

---

## Where Information Lives (GitHub vs docs)

Split by the **nature** of the information, not by convenience. One source of truth per level —
never duplicate the same list in two places.

| Information                                          | Home                                                                             | Why                                                                     |
| ---------------------------------------------------- | -------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Actionable tasks, tech debt, bugs, features to build | **GitHub Issues + Milestones + Project**                                         | they have a lifecycle (open → closed), discussion, PR links             |
| Macro roadmap (the phases)                           | **`apps/docs/roadmap.md`** — points to milestones, doesn't duplicate task detail | @imported into CLAUDE.md → always in Claude's context; big-picture view |
| Current state + blockers                             | **`apps/docs/context/project-state.md`** (actionable blockers → open an issue)   | session brief                                                           |
| Decisions, architecture, the "why"                   | **ADRs + `decisions-log.md`**                                                    | reference knowledge, versioned with the code                            |

Rules:

- A new **task or debt** → open a GitHub issue (label + milestone), not a memory file or a `.md`
  bullet.
- A new **decision or rationale** → ADR or `decisions-log.md` (versioned with the code).
- `roadmap.md` stays the macro fil directeur and links to milestones for the granular todo.

---

## Reference

- Skills detail: `apps/docs/skills-and-agents.md`
- ADRs: `apps/docs/adr/index.md`
- Specs: `apps/docs/specs/`
- Roadmap: `apps/docs/roadmap.md`
- Project state: `apps/docs/context/project-state.md`
- Issues / milestones / project: GitHub (see roadmap milestones for the active todo)
- Retrospectives: `apps/docs/context/retrospectives/`

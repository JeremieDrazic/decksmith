# Delivering

## Before opening the pull request

- One branch and one PR per feature. Never commit to `main`.
- Conventional commits (`feat`, `fix`, `chore`…): release-please reads them (ADR-0028).
- **`pnpm verify` is green.** It is exactly what CI runs — the one command equal to CI (#143 §4):
  format, lint (walls + type-aware), the walls probe, the effects, design-system and React Compiler
  ratchets, dead code, duplication, typecheck, tests and the Storybook tests. Green locally means
  green in CI.
- **`pnpm review` has run** on the branch (uncommitted work included). It is the pre-PR diff check:
  it refuses the certain (size over the limit, a new source file with no test, a new component with
  no story) and lists the judgement calls (a dependency added, a new effect, the spread across
  packages). It is agent-agnostic, so it covers Codex too. Fix what it refuses; answer what it lists
  in the PR.
- **If you changed a `packages/services` raw-SQL query** (`$queryRaw` / `Prisma.sql`), run
  `pnpm test:integration` against a throwaway local Postgres (your local Supabase stack) — these
  tests need a database, so they are not in `pnpm verify`; CI runs them in their own job (#143 §5).
- **If you added or changed a query or a read route**, walk the checklist of
  [backend-performance.md](./backend-performance.md): round trips counted, pages read with the real
  volume for the worst values, both given in the PR. A local timing is not a measure.
- **If your change touches a journey** a journey test covers (sign-in, a milestone step), run
  `pnpm e2e` before opening the PR — so CI is not the first place a break shows. Journey tests run
  the assembled stack and need it up (`supabase start` + `pnpm dev:app`), so they are **not** in
  `pnpm verify` or the pre-commit hook; CI runs them in their own required job (#143 §6). See
  [`apps/e2e/README.md`](https://github.com/JeremieDrazic/decksmith/blob/main/apps/e2e/README.md).
- Any UI you changed has been looked at in a browser or in Storybook.
- The reviewers matching the diff have run (Claude Code: see
  [WORKFLOW.md](../../.claude/WORKFLOW.md)). Their findings are fixed or listed in the PR. An
  opinion is never applied silently: it goes to Jérémie.
- **Cross-review** (#143 §2): a PR opened by one agent is read by the other before it reaches
  Jérémie — Codex's PRs go through Claude Code's reviewers, and the reverse when useful. The review
  reads the diff against [drift-families.md](./drift-families.md). Every drift it catches becomes a
  rule in the same PR (linter or `pnpm review` if a machine can see it, otherwise a pitfall file)
  and is filed under its family in `drift-families.md`.
- Docs updated: [roadmap.md](../roadmap.md), [project-state.md](../context/project-state.md), and
  [decisions-log.md](../context/decisions-log.md) if a decision was taken.

## What the pull request contains

Fill [PULL_REQUEST_TEMPLATE.md](../../.github/PULL_REQUEST_TEMPLATE.md). Someone reading only the PR
must be able to say what changed, what was left out, how to see it, and what was decided:

- **What changed and why**, in prose.
- **Out of scope**, listed, so nothing looks forgotten.
- **How to see it work**: commands, route or story to open.
- **Learned**: the one or two things worth understanding in this change, and the trade-off that was
  settled. A PR with no trade-off either decided nothing or hides what it decided.
- **Decided without asking**: every choice made with a default instead of a question, so Jérémie can
  contest it.

## Then

Stop. Do not start the next feature before Jérémie has reviewed.

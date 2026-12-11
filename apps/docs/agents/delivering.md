# Delivering

## Before opening the pull request

- One branch and one PR per feature. Never commit to `main`.
- Conventional commits (`feat`, `fix`, `chore`…): semantic-release reads them.
- Format, lint, typecheck and tests green.
- Any UI you changed has been looked at in a browser or in Storybook.
- The reviewers matching the diff have run (Claude Code: see
  [WORKFLOW.md](../../.claude/WORKFLOW.md)). Their findings are fixed or listed in the PR. An
  opinion is never applied silently: it goes to Jérémie.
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

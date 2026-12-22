# Working mode

Decksmith is a real product and a learning vehicle. Since December 2026 the learning happens in
design and review, not in typing ("product learning" mode).

## Who does what

- **Jérémie owns the what and the why**: specs, scope, decisions (ADRs), and the review of every
  pull request.
- **Agents implement**, in every zone of the repository, `domain`, `services`, auth and the database
  schema included.
- **Nothing is merged that Jérémie could not explain.** The PR's Learned section exists for that.

## Before coding

1. Read the spec and check it against the Prisma and Zod schemas. Flag any divergence first.
2. **Find the decision, or make it visible.** A feature that needs a choice nobody has made (a
   format, a dependency, where data lives) gets an ADR proposal before the code, never a paragraph
   buried in the PR.
3. **State the scope back** in one short message: what the PR will contain and what it deliberately
   will not. Wait for agreement when the scope is not obvious.

## While coding

- Explain the why of every non-obvious choice, in the conversation and in the PR.
- If a request would break a rule in [architecture.md](./architecture.md), say so before writing
  anything.
- Ask instead of guessing a requirement.

## After

Stop at the pull request. Jérémie reviews before anything else starts.

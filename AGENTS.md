# Decksmith — for every agent

Read this whole file before starting. It is short on purpose: each rule lives once, in
[`apps/docs/agents/`](apps/docs/agents/), and this file tells you which one to read for what you are
about to do.

## Always

- **Jérémie decides, you implement.** He owns specs, scope and decisions, and reviews every PR.
  Write so that he understands the change from the PR alone. →
  [working-mode.md](apps/docs/agents/working-mode.md)
- **Never cross a package boundary.** Prisma stays server-side, domain logic stays pure, `apps/web`
  talks to `apps/api` over HTTP only. → [architecture.md](apps/docs/agents/architecture.md)
- **A test in the same session** as the code it tests. Never later.
- **Never add a dependency silently.**
- **Stop at the pull request.** Do not chain the next feature.
- **Never touch the production database.** Your local `.env` points at the local Supabase stack
  (127.0.0.1) and never holds cloud credentials. Schema changes are committed migrations applied by
  the deploy — never `db push` / `db seed` / `migrate reset` against a shared database, never a
  manual deploy. → [database.md](apps/docs/deployment/database.md)
- Code, comments and docs in English; conversations with Jérémie in French.

## Before you start a feature

1. Read [roadmap.md](apps/docs/roadmap.md) and the "Next Up" section of
   [project-state.md](apps/docs/context/project-state.md): check the feature belongs to the current
   milestone, and say so if it does not.
2. Read the spec in [`apps/docs/specs/`](apps/docs/specs/) and check it against the Prisma and Zod
   schemas.
3. Read [working-mode.md](apps/docs/agents/working-mode.md): state the scope back, and make
   undecided choices visible before coding.

## Before you write code

| You are about to touch                      | Read first                                                                                                                                          |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Any code                                    | [coding-rules.md](apps/docs/agents/coding-rules.md), [testing.md](apps/docs/agents/testing.md)                                                      |
| A new file of a kind that has a model       | [references.md](apps/docs/agents/references.md) — read its reference and match its shape                                                            |
| Package imports, a new package              | [architecture.md](apps/docs/agents/architecture.md)                                                                                                 |
| `apps/api`, `packages/services`, Fastify    | [fastify.md](apps/docs/context/pitfalls/fastify.md)                                                                                                 |
| A query, a read route, what the sync stores | [backend-performance.md](apps/docs/agents/backend-performance.md)                                                                                   |
| Auth, Supabase, the database                | [supabase.md](apps/docs/context/pitfalls/supabase.md)                                                                                               |
| A component, a screen, styles               | [design-rules.md](apps/docs/agents/design-rules.md), [DESIGN.md](apps/docs/design/DESIGN.md), [frontend.md](apps/docs/context/pitfalls/frontend.md) |
| TypeScript config, tooling, build           | [typescript.md](apps/docs/context/pitfalls/typescript.md)                                                                                           |
| `package.json`, the pnpm catalog            | [dependencies.md](apps/docs/agents/dependencies.md)                                                                                                 |

## Before you open a pull request

Read [delivering.md](apps/docs/agents/delivering.md) and fill
[PULL_REQUEST_TEMPLATE.md](.github/PULL_REQUEST_TEMPLATE.md). Run **`pnpm verify`** (the one command
equal to CI) and **`pnpm review`** (the pre-PR diff check) first. A PR by one agent is
cross-reviewed by the other against [drift-families.md](apps/docs/agents/drift-families.md) before
it reaches Jérémie.

## Where things are

- Decisions: [`apps/docs/adr/`](apps/docs/adr/) · Specs: [`apps/docs/specs/`](apps/docs/specs/) ·
  Roadmap: [roadmap.md](apps/docs/roadmap.md)
- Current state: [project-state.md](apps/docs/context/project-state.md) · Tasks: GitHub issues

# Architecture

The dependency graph is [ADR-0005](../adr/0005-package-boundaries-and-dependency-graph.md) — read it
in full before anything that touches the architecture: a new package, an import across a package
boundary, or moving where logic lives. This page is the short version an agent needs before writing
an import. Where they disagree, the ADR wins and this page is fixed.

These rules are **machine-enforced** (#143 §1): each zone has a `no-restricted-imports` override in
`.oxlintrc.json`, so a forbidden import fails `pnpm lint`. Adding a workspace package means adding
its wall — `pnpm walls:prove` plants a forbidden import per wall to prove each refuses, and fails if
any package has none.

- Prisma models never leave `packages/db` and the server side; every boundary uses DTOs from
  `packages/schema`.
- Domain logic lives only in `packages/domain`: pure functions, no I/O, no HTTP, no React.
- `apps/*` orchestrate and never implement business rules. Orchestration lives in
  `packages/services`; API routes are HTTP glue
  ([ADR-0024](../adr/0024-service-layer-architecture.md)).
- `apps/api` is the only backend: no server functions or API routes in `apps/web`. Route loaders
  call `apps/api` over HTTP, even though they run on the server.
- `apps/web` never imports `packages/db`, `packages/services` or `@decksmith/domain`. Pure domain
  utilities reach the client only through `packages/web-ui`
  ([ADR-0016](../adr/0016-tanstack-start.md)).
- Auth goes through the API: front → `apps/api` → Supabase, never front → Supabase.
- PDF generation only in the worker.
- `apps/e2e` (journey tests) imports nothing from the application — only `db`/`schema` to seed its
  fixture. It reaches the app through the browser and the API over HTTP (#143 §6).
- TypeScript strict everywhere. No circular dependencies.

# Architecture Decision Records

This directory contains all architecture decisions for Decksmith.

ADRs are **living documents**: they can be amended as the project evolves. Each ADR tracks its
evolution history.

---

## Active ADRs

| ID                                                        | Title                                                 | Status   | Date       |
| --------------------------------------------------------- | ----------------------------------------------------- | -------- | ---------- |
| [0001](./0001-use-fastify-as-web-framework.md)            | Use Fastify as Web Framework                          | Active   | 2026-01-03 |
| [0002](./0002-monorepo-with-pnpm-and-turborepo.md)        | Monorepo Structure with pnpm and Turborepo            | Active   | 2026-01-08 |
| [0003](./0003-typescript-strict-configuration.md)         | TypeScript Strict Mode Configuration                  | Active   | 2026-01-08 |
| [0004](./0004-code-quality-and-formatting-standards.md)   | Code Quality and Formatting Standards                 | Active   | 2026-01-08 |
| [0005](./0005-package-boundaries-and-dependency-graph.md) | Package Boundaries and Dependency Graph               | Active   | 2026-01-08 |
| [0006](./0006-testing-strategy-with-vitest.md)            | Testing Strategy with Vitest and Storybook            | Active   | 2026-01-08 |
| [0007](./0007-job-queue-bullmq-redis.md)                  | Job Queue with BullMQ and Redis                       | Active   | 2026-01-10 |
| [0008](./0008-mobile-first-web-design-principles.md)      | Mobile-First Web Design Principles                    | Active   | 2026-02-04 |
| [0009](./0009-responsive-feature-strategy.md)             | Responsive Feature Strategy                           | Active   | 2026-02-04 |
| [0010](./0010-link-sharing-meta-tags.md)                  | Link Sharing Meta Tags                                | Active   | 2026-02-04 |
| [0011](./0011-file-folder-conventions.md)                 | File and Folder Conventions                           | Active   | 2026-02-03 |
| [0012](./0012-prisma-database-package.md)                 | Prisma Database Package Configuration                 | Active   | 2026-02-06 |
| [0013](./0013-migrate-to-oxlint-and-oxfmt.md)             | Migrate to Oxlint and Oxfmt                           | Active   | 2026-03-15 |
| [0014](./0014-auth-api-proxied.md)                        | API-Proxied Auth                                      | Active   | 2026-03-17 |
| [0015](./0015-design-system-architecture.md)              | Design System Architecture                            | Active   | 2026-12-14 |
| [0016](./0016-tanstack-start.md)                          | TanStack Start for apps/web                           | Active   | 2026-05-31 |
| [0017](./0017-packages-tokens-architecture.md)            | `packages/tokens` Implementation Architecture         | Active   | 2026-06-08 |
| [0018](./0018-frontend-library-stack.md)                  | Frontend Library Stack                                | Active   | 2026-06-08 |
| [0019](./0019-web-ui-component-architecture.md)           | `packages/web-ui` Component Architecture              | Active   | 2026-12-14 |
| [0020](./0020-tanstack-db-reactive-store.md)              | TanStack DB — Reactive Client Store                   | Draft    | 2026-06-19 |
| [0021](./0021-icon-sizing-convention.md)                  | Icon Sizing Convention in `packages/web-ui`           | Active   | 2026-06-27 |
| [0022](./0022-row-level-security.md)                      | Row Level Security Strategy                           | Active   | 2026-06-30 |
| [0023](./0023-auth-guard-ssr-beforeload.md)               | Auth Guard via beforeLoad + SSR Cookie Forwarding     | Active   | 2026-07-08 |
| [0024](./0024-service-layer-architecture.md)              | Service Layer Architecture                            | Active   | 2026-07-14 |
| [0025](./0025-i18n-strategy.md)                           | Internationalisation Strategy                         | Active   | 2026-07-14 |
| [0026](./0026-reverse-proxy-traefik.md)                   | Reverse Proxy & Deployment Topology (Traefik)         | Active   | 2027-01-02 |
| [0027](./0027-web-hosting-ssr-node-server.md)             | Web Hosting — TanStack Start SSR Node Server          | Active   | 2027-01-02 |
| [0028](./0028-release-versioning.md)                      | Release & Versioning — release-please                 | Active   | 2026-12-30 |
| [0029](./0029-multi-face-card-modeling.md)                | Multi-Face Card Modeling & Scryfall Fields            | Active   | 2026-07-30 |
| [0030](./0030-worker-database-access.md)                  | Worker Database Access — Prisma Direct                | Active   | 2026-08-09 |
| [0031](./0031-job-queue-bullmq-redis.md)                  | Job Queue — BullMQ + Self-Hosted Redis                | Active   | 2026-08-09 |
| [0032](./0032-card-search-architecture.md)                | Card Search Architecture                              | Active   | 2027-01-02 |
| [0033](./0033-local-jwt-verification.md)                  | Local JWT Verification with getClaims                 | Active   | 2026-12-01 |
| [0034](./0034-loading-feedback-and-motion.md)             | Loading Feedback, Skeletons, and Mana Motion Language | Active   | 2026-12-03 |
| [0035](./0035-ssr-data-fetching-query-router-context.md)  | SSR Data-Fetching — Query in Router Context           | Active   | 2026-12-22 |
| [0036](./0036-set-reference-table.md)                     | Set Reference Table — Editions, Symbols and Grouping  | Active   | 2027-01-02 |
| [0037](./0037-react-compiler.md)                          | React Compiler — Memoisation at Build Time            | Active   | 2027-01-01 |
| [0038](./0038-production-database-on-the-vps.md)          | Production Database on the VPS — Postgres Next to API | Proposed | 2027-01-02 |

---

## How to Create a New ADR

### Using Claude Code (recommended)

In VSCode, open Claude Code and use the ADR creation skill:

```
/adr.create

I want to document [your decision]
```

Claude Code will guide you through the process using the template.

### Manually

1. Copy `template.md` to a new file: `XXXX-short-title.md` (use next sequential number)
2. Fill in all sections based on template structure
3. Update this README with the new entry
4. Commit with message: `docs: add ADR-XXXX [title]`

---

## How to Update an Existing ADR

In Claude Code:

```
/adr.update

Update ADR-XXXX: [describe the change]
```

ADRs are living documents. Updates should:

- Preserve evolution history (add entry in "Evolution History" section)
- Update "Last Updated" date
- Change status if needed (Active → Deprecated → Superseded)
- Never delete or rewrite history

---

## ADR Status Values

- **Draft**: Under discussion, not yet implemented
- **Active**: Current decision, implemented and in use
- **Deprecated**: No longer recommended, but not yet replaced
- **Superseded**: Replaced by a newer ADR (link to successor)

# syntax=docker/dockerfile:1
# Build context: workspace root
#   docker build -f apps/api/Dockerfile -t decksmith-api .

# ── builder ──────────────────────────────────────────────────────────────────
FROM node:22.23.4-alpine3.24 AS builder
RUN corepack enable
WORKDIR /app

# Layer: workspace manifests — invalidated only when deps change, not on source edits.
COPY pnpm-workspace.yaml pnpm-lock.yaml package.json turbo.json ./
COPY apps/api/package.json             ./apps/api/
COPY packages/config/package.json      ./packages/config/
COPY packages/db/package.json          ./packages/db/
COPY packages/domain/package.json      ./packages/domain/
COPY packages/schema/package.json      ./packages/schema/
COPY packages/services/package.json    ./packages/services/
COPY packages/utils/package.json       ./packages/utils/

# packages/db has a `postinstall: prisma generate` that runs during install — it needs the schema
# and prisma.config.ts. Copying them here (before install) keeps the Docker flow identical to a
# fresh `pnpm install` on a dev machine: the Prisma Client is generated into packages/db/src/generated.
# prisma.config.ts falls back to a placeholder DATABASE_URL, so generate needs no .env / secrets.
COPY packages/db/prisma/          ./packages/db/prisma/
COPY packages/db/prisma.config.ts ./packages/db/

RUN pnpm install --frozen-lockfile

# Layer: source — invalidated on any source change.
# The host's src/generated is excluded by .dockerignore; the client generated at install stays.
COPY apps/api/          ./apps/api/
COPY packages/config/   ./packages/config/
COPY packages/db/       ./packages/db/
COPY packages/domain/   ./packages/domain/
COPY packages/schema/   ./packages/schema/
COPY packages/services/ ./packages/services/
COPY packages/utils/    ./packages/utils/

# Compile all packages in dependency order, ending with apps/api.
# The generated Prisma Client (plain .ts under src/generated) is compiled to dist/ like any source —
# no engine binary, no asset-copy step (Prisma 7 uses a platform-independent WASM query compiler).
RUN pnpm turbo build --filter=...@decksmith/api

# Create a self-contained production directory.
# --prod          drops devDependencies (the prisma CLI, tsx, typescript…).
# --no-optional   drops optionalDependencies. @prisma/client declares the prisma CLI as an OPTIONAL
#                 peer, which pnpm records as an optionalDependency of the resolved client — without
#                 this flag pnpm ships the CLI + @prisma/dev + pglite + studio-core (~240MB) that the
#                 runtime never imports. The real client runtime (@prisma/client-runtime-utils) is a
#                 regular dependency and is kept.
# --legacy        pnpm v10+ requires inject-workspace-packages=true otherwise; --legacy keeps the
#                 pre-v10 behaviour (virtual store in /deploy/node_modules/.pnpm/).
# --ignore-scripts deploy is packaging, not building: the Prisma Client is already compiled into
#                 packages/db/dist. Without this, pnpm re-runs packages/db's `postinstall` (prisma
#                 generate) in a --prod tree where the prisma CLI was dropped, and fails.
RUN pnpm deploy --filter @decksmith/api --prod --no-optional --ignore-scripts --legacy /deploy

# A second, self-contained tree for the DB package — WITHOUT --prod, so the Prisma CLI (a
# devDependency, dropped from the API image to save ~240MB) is KEPT. This is what runs
# `prisma migrate deploy` at deploy time; see the `migrate` stage below.
# --ignore-scripts skips the postinstall `prisma generate`: migrate deploy applies SQL through
# the migration engine from the committed migrations + schema, and needs no generated client.
RUN pnpm deploy --filter @decksmith/db --ignore-scripts --legacy /migrate

# ── migrate ──────────────────────────────────────────────────────────────────
# One-shot image run by the deploy (compose service `migrate`) BEFORE the API starts.
# It applies every pending migration and exits; a failure exits non-zero, so the API —
# which waits on `depends_on: migrate: condition: service_completed_successfully` — never
# starts against a half-migrated database. Shares the node:alpine base layer with the other
# images, so the incremental disk cost on the server is just the Prisma CLI layer.
FROM node:22.23.4-alpine3.24 AS migrate
WORKDIR /app
COPY --from=builder --chown=node:node /migrate .
ENV NODE_ENV=production
USER node
# DATABASE_URL MUST be present in the container's environment at run time (compose injects only
# that one variable — see the `migrate` service). prisma.config.ts reads it from the environment:
# its `../../.env` dotenv load is a no-op here and falls back to process.env.
CMD ["node_modules/.bin/prisma", "migrate", "deploy"]

# ── runner ───────────────────────────────────────────────────────────────────
# Plain node:22-alpine — no corepack/pnpm at runtime, only `node`.
# The runner receives only /deploy: the pnpm global store stays in the builder stage.
FROM node:22.23.4-alpine3.24 AS runner
WORKDIR /app
COPY --from=builder --chown=node:node /deploy .

ENV NODE_ENV=production
ENV PORT=3000
# Deployed version (release-please, ADR-0028), surfaced at /api/version. Empty in local builds.
ARG APP_VERSION=""
ENV APP_VERSION=$APP_VERSION
USER node
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- "http://127.0.0.1:$PORT/api/health" || exit 1

CMD ["node", "dist/index.js"]

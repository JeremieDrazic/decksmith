# Database: development, production, and migrations

Decksmith keeps **two separate databases**, and schema changes travel from one to the other as
**committed migrations**, never as ad-hoc pushes. This page is the reference for that split and the
one-time setup it needs.

## Why two databases

Merging to `main` deploys to production automatically. Until this split, dev and production shared
**one** Supabase project, and every schema change after the first went through `prisma db push` —
which rewrites the schema in place with no history. One stray `db push` could drop a production
column or data with no way back. Separating the two removes that whole class of accident, and the
local stack is also what the journey tests sign in against (#143 §6).

|                | Development + journey tests                                    | Production                                      |
| -------------- | -------------------------------------------------------------- | ----------------------------------------------- |
| Where          | **Supabase local stack** in Docker (OrbStack), on your machine | Supabase **cloud** project                      |
| Points at it   | your local `.env` (`DATABASE_URL` host `127.0.0.1`)            | the server `~/apps/decksmith/.env` only         |
| Schema changes | `db push` / `migrate dev` freely                               | only `migrate deploy`, run by the deploy        |
| Credentials    | fixed public local defaults                                    | never leave the server / the Supabase dashboard |

Decision recorded on issue #143 (2026-12): the local stack over a second free-tier cloud project —
it is needed for journey-test sign-in anyway, fully isolates dev from prod, and does not depend on a
free project (one was already purged after a pause).

## The local stack

Prerequisites: OrbStack (or Docker) running, and the Supabase CLI
(`brew install supabase/tap/supabase`).

> CI pins the Supabase CLI to a fixed version in `.github/workflows/ci.yml` (the journey job's
> `supabase/setup-cli` step) so the local stack is identical in CI and on a laptop. The CLI version
> decides which service images `supabase start` pulls, so after a local `brew upgrade supabase`,
> bump the CI pin to match — move both together.

```bash
supabase start          # first run pulls the images (~a few GB); then boots in seconds
supabase status         # prints the local URLs + anon / service_role keys
supabase stop           # when you are done
```

Point your root `.env` at it (these are fixed public local values — not secrets):

```bash
DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:54322/postgres
SUPABASE_URL=http://127.0.0.1:54421   # 54321 by default; moved to avoid a local port clash — see supabase/config.jsonc
SUPABASE_ANON_KEY=<supabase status → anon key>
SUPABASE_SERVICE_ROLE_KEY=<supabase status → service_role key>
```

Create the schema in the fresh local database with the committed migrations:

```bash
pnpm --filter @decksmith/db db:migrate:deploy
```

`db:push`, `db:seed` and `db:migrate:dev` are guarded by `scripts/assert-local-db.mjs`: they refuse
to run unless `DATABASE_URL` resolves to `127.0.0.1` / `localhost`. Raw `prisma db push` /
`prisma migrate reset` are also denied to Claude Code in `.claude/settings.json`.

## Migrations

Prisma tracks an ordered history of SQL scripts in the `_prisma_migrations` table and only runs the
ones a database has not seen. The history starts from a single **baseline** migration
(`packages/db/prisma/migrations/20261211000000_baseline`) that describes the whole schema as it
already exists in production — generated with `prisma migrate diff --from-empty --to-schema`, plus
the raw expression / trigram / sort indexes from `sql/card-search-indexes.sql` that Prisma cannot
express.

From here on, **every schema change is a committed migration**:

```bash
# against the local stack only
pnpm --filter @decksmith/db db:migrate:dev --name add_decks
# commit the generated prisma/migrations/<timestamp>_add_decks/ folder with the code
```

> **Raw SQL indexes go into migrations too.** `sql/card-search-indexes.sql` used to reach prod
> because `db push` replayed it everywhere. Prod no longer runs `db push` — only `migrate deploy` —
> so any change to that file must be copied into a new migration's `migration.sql` (the same way it
> was folded into the baseline) to reach production. `db push` replaying it is now a local-dev
> convenience only, not a deployment path.

### The deploy applies migrations

The production API image drops the Prisma CLI to stay small, so migrations run from a dedicated
one-shot image (`apps/api/Dockerfile`, `migrate` stage → `decksmith-migrate`). In
`deploy/compose.yml` the `migrate` service runs `prisma migrate deploy` and exits.
`deploy/rollout.sh` runs it first and stops on a failure, so the new app never starts against a
half-migrated database; the `api` and `worker` services also wait on its successful exit
(`depends_on: condition: service_completed_successfully`).

**A migration runs while the previous version is still serving**, since a deploy no longer cuts the
API ([reverse-proxy.md](./reverse-proxy.md#deploying-without-a-cut)). It must therefore leave the
previous version working: adding a table, a nullable column or one with a default, or an index on a
small table is fine (on a large one, `CREATE INDEX CONCURRENTLY`: a plain one blocks writes while it
builds). Removing or renaming something the running code reads, or adding a required column with no
default, takes two deploys: the first makes the code ready, the second changes the schema.

> **If a migration fails**, nothing was replaced: the previous version keeps serving. Fix the
> migration and merge; or re-run the deploy job, which runs the `migrate` container again.

### The deploy removes the images of earlier deploys

Each deploy pulls five new images, about 2 GB. Until 2026-12-31 nothing removed the old ones: the
disk filled up (365 images, 73 GB), the `migrate` container failed with `ENOSPC`, and `api` and
`worker` never started. The deploy job now ends with a step that removes every Decksmith image not
tagged with the deployed commit. It touches no other project's image, and an older version is pulled
again from GHCR if a rollback needs it.

The step runs after the restart. If the disk is already full before the pull, the deploy fails first
and the step never runs: free the space once by hand (`docker image prune -a -f`), then re-run the
deploy.

## Reading production timings

The API logs one line when a request arrives (`req.url`) and one when it answers (`responseTime`, in
ms, and `res.statusCode`), joined by `reqId`. On the server, read-only:

```bash
cd ~/apps/decksmith && docker compose logs --no-log-prefix --since 30m api
```

The logs start when the container did, so at the last deploy. Read the times of one route in three
situations, never as an average ([backend-performance.md](../agents/backend-performance.md), rule
8): right after another request, after a pause of more than ten seconds, and for a value never asked
before. The first is the query's own time, the second shows a connection being reopened, the third
shows what the database reads from disk.

## One-time setup (run by Jérémie, with production credentials)

> **Order matters — do this BEFORE merging the PR that introduces this flow.** Once merged, the
> deploy runs `migrate deploy` automatically; if the baseline has not been resolved in prod first,
> it tries to `CREATE TABLE` objects that already exist, fails, and the `depends_on` gate takes
> `api` + `worker` down. So run steps 1–5 here in the same sitting as the merge, not "whenever".
>
> (The new `decksmith-migrate` GHCR package is published **public automatically** — this repo is
> public, so the package inherits its visibility and the VPS's unauthenticated `docker compose pull`
> works on the first deploy. No manual visibility flip is needed. Verified on the 2026-12-15
> deploy.)

These touch production or need the cloud credentials agents never hold. Run them **once**, in order,
from a shell whose `.env` still points at the cloud (before switching `.env` to the local stack).

**1. Back up production** to a local file:

```bash
pg_dump "$DATABASE_URL" --no-owner --no-privileges -Fc -f decksmith-prod-$(date +%Y%m%d).dump
```

**2. Test the restore** by loading that dump into the fresh local stack — this proves the backup is
usable and gives dev a real dataset (no second cloud project needed):

```bash
pg_restore --no-owner --no-privileges --clean --if-exists \
  -d "postgresql://postgres:postgres@127.0.0.1:54322/postgres" decksmith-prod-YYYYMMDD.dump
```

**3. Verify prod has not drifted from the schema** — `migrate resolve --applied` only writes a "this
ran" row; it never checks. It is safe only if the baseline SQL really is what is live in prod. This
read-only diff reads the datasource from `.env` (still the cloud at this point):

```bash
pnpm --filter @decksmith/db exec prisma migrate diff \
  --from-config-datasource --to-schema prisma/schema.prisma
```

The **only** expected output is these two lines — the raw sort indexes from
`sql/card-search-indexes.sql`, which cannot live in `schema.prisma` (`DESC NULLS LAST`), so the diff
always reports them as "extra in the database". This is not drift:

```
[*] Changed the `cards` table
  [-] Removed index on columns (first_released_at, oracle_id)
  [-] Removed index on columns (name, oracle_id)
```

**Anything else** it prints is real drift (a hand-run `ALTER`, a half-applied push) to reconcile in
`schema.prisma` or prod _before_ baselining, never after. (The full-text and trigram GIN indexes do
not appear — Prisma does not introspect expression / non-default-opclass indexes.)

**4. Mark the baseline as already applied in production** — its schema already exists (it was built
with `db push`), so Prisma must record the baseline as applied without re-running it:

```bash
pnpm --filter @decksmith/db exec prisma migrate resolve --applied 20261211000000_baseline
# confirm:
pnpm --filter @decksmith/db exec prisma migrate status   # → "Database schema is up to date"
```

**5. Switch your local `.env`** to the local-stack values above. Production credentials then live
only on the server and in the Supabase dashboard.

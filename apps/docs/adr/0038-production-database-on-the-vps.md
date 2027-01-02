# ADR-0038: Production Database on the VPS — Postgres Next to the API

**Last Updated:** 2027-01-02  
**Status:** Proposed  
**Context:** Decksmith

---

> **Proposed, not decided.** Nothing is built. This ADR is the plan Jérémie reviews before any code
> or any change on the server (#396). Four choices are his; they are listed under
> [Open decisions](#open-decisions).

## Context

The production database is a Supabase cloud project on the free plan. The API, the worker and the
web server run on one VPS, behind Traefik (ADR-0026). On 2027-01-02 five slownesses were fixed on
`/cards`, one symptom at a time (#385, #390, #392, #394, #400). Measured afterwards in the
production API logs, they came down to two facts about where the database is and how big it is:

| Fact                   | Measure                                                       | What it costs                                                                       |
| ---------------------- | ------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| It is far from the API | about 30 ms for each query, before the database does anything | a floor under every route: one query, 30 ms; two, 60 ms                             |
| It has little memory   | 0.5 GB of RAM for 350 MB of data                              | what is read for the first time comes from disk: 0.3 to 0.9 s for an edition, 4.2 s |

The second fact is the one no code removes. A search on one colour reads the whole `cards` table (41
MB, 5,300 pages) to count its matches. With the table in memory that takes 10 to 20 ms; from disk it
took 4.2 s (ADR-0032, 2027-01-02). The structures that would shrink that read were measured and not
kept: they bring it to about 1,000 pages, still a second from disk.

The free plan has two more limits, read from Supabase's documentation on 2027-01-02: **no automatic
backup**, and a project **paused after a week without database activity** (a first project was
already lost that way, `database.md`).

The VPS has room. Read on the server on 2027-01-02:

|        | Total                   | Used                   | Available |
| ------ | ----------------------- | ---------------------- | --------- |
| Memory | 3.8 GB                  | 1.5 GB (14 containers) | 2.2 GB    |
| Disk   | 75 GB                   | 11 GB                  | 61 GB     |
| CPU    | 2 cores, load about 0.2 |                        |           |

It already runs one Postgres, GlitchTip's, in a container.

## Current Decision

**Proposed: the production database becomes a Postgres container on the VPS, reachable only from the
application's internal Docker network. Supabase keeps authentication, and nothing else.**

1. **The container.** A `postgres` service in `deploy/compose.yml`: the official image pinned by
   digest, a named volume for its data, the `internal` network only, no published port, a
   healthcheck, a memory limit, its password in the server's `.env`. It loads `pg_stat_statements`,
   so production can at last be read in pages and not only in milliseconds
   (`backend-performance.md`, rule 2).
2. **Who connects.** `DATABASE_URL` in the server's `.env` points at it. The API, the worker and the
   `migrate` job read that one variable today: no application code changes. The application connects
   as a role that owns the database, not as the superuser.
3. **Authentication stays on Supabase.** The API already treats it as another system: it calls
   Supabase Auth over HTTPS and verifies tokens locally (ADR-0014, ADR-0033), and a sign-up that
   cannot write its profile row deletes the account it just created. The `users` table moves with
   the rest; it has no foreign key to Supabase's own tables.
4. **Backups** (see [below](#backups)): a nightly dump kept on the server, the user tables copied
   off the server, a restore that is tested, and an alert when a night is missed.
5. **Development and CI do not change**: the Supabase local stack and the bare `postgres:17` of CI.

### What moves, and how

Card data is 99 % of the volume and is not ours: the worker rebuilds it from Scryfall in about three
minutes. User data is ours and is tiny (a handful of accounts, Jérémie's). The move uses that:

```
VPS Postgres (empty)
  1. migrate deploy          the schema, from the committed migrations
  2. copy the user tables    from Supabase: users, preferences, decks, collections, tags
  3. run the two syncs       sets, then cards: the catalog, rebuilt
```

The same three steps are the recovery after a lost disk. The move is therefore the first restore
drill, done before production depends on it.

### The cutover

Jérémie runs it, from a runbook written in the same PR as the compose change. Agents never hold
production credentials (`AGENTS.md`).

| Step | What                                                                                           | Production reads |
| ---- | ---------------------------------------------------------------------------------------------- | ---------------- |
| 1    | Deploy the `postgres` and `backup` services. Nothing uses them yet.                            | Supabase         |
| 2    | Rehearse: schema, a copy of the user tables, the syncs. Compare row counts with Supabase.      | Supabase         |
| 3    | Stop the worker. Copy the user tables again. Switch `DATABASE_URL`. Run the rollout (no cut).  | the VPS          |
| 4    | Check: sign in, `/cards`, the server times of the card routes, a first backup and its restore. | the VPS          |
| 5    | A week later: empty the `public` tables on Supabase.                                           | the VPS          |

**Rollback** until step 5 is one line: `DATABASE_URL` back to Supabase, and a rollout. Anything
written between the switch and a rollback stays on the VPS and would have to be copied back by hand.
With a handful of accounts, all Jérémie's, that window is accepted.

### Backups

A backup that sits on the disk it protects is not a backup, and a backup nobody has restored is a
hope.

- **Every night**, a `backup` service dumps the whole database (`pg_dump`, compressed: the local
  copy of production gives an idea of the size, 350 MB before compression) to a volume on the
  server, and keeps 7 days. It covers a mistake: a bad migration, a wrong delete.
- **Off the server**, the same night: the user tables only, encrypted before they leave. A few
  kilobytes today. It covers the loss of the server. The catalog is not copied: Scryfall is its
  backup.
- **A restore is tested**: at the cutover (above), then by a script that loads the last dump into a
  throwaway container and compares row counts, run on a schedule.
- **A missed night raises an alert**: the backup job calls a heartbeat URL when it succeeds, on the
  uptime service already in place (Better Stack). Silence is the alarm.

### What it changes for the rules

- A query costs a fraction of a millisecond of network instead of 30 ms. Counting round trips
  (`backend-performance.md`, rule 1) stays good practice, at a lower price.
- Nothing needs a cache in the API's memory (rule 7): the edition list takes about 5 ms next to its
  database.
- The Row Level Security policies (ADR-0022) are not applied on the VPS database. They exist to stop
  Supabase's public REST interface from reading user tables, and they call `auth.uid()`, a function
  only Supabase has. The new database has no public interface at all. ADR-0022 is amended at the
  cutover.
- The query budgets keep their meaning: pages read are pages read wherever the database is.

## Rationale

- **It removes both causes, and it is the only option that does.** More memory at Supabase removes
  the second; nothing but distance removes the first.
- **Deterministic behaviour.** Today the same request takes 30 ms or 4 s depending on what another
  request read before. With the whole database in memory, a route's time is its query's time.
- **Clarity over cleverness.** Five fixes in a day worked around the database's location. The sixth
  would have been a second copy of the searchable columns. Moving the database is one change that
  leaves the code as it is.
- **The risk it adds is bounded by what the data is.** Losing the catalog costs three minutes. Only
  the user tables are irreplaceable, and they are small enough to copy off the server every night.

## Trade-offs

**Benefits:**

- Every database round trip drops from about 30 ms to well under 1 ms.
- The whole database (350 MB) fits in memory: no first read from disk, so no multi-second search.
- Backups exist, where the free plan has none, and no project can be paused under the application.
- Production can be measured in pages read (`pg_stat_statements`), as CI is.
- No monthly cost.

**Costs:**

- **Jérémie operates a database**: backups, a restore drill, minor upgrades (a digest bump in a PR,
  a few seconds of restart), a major upgrade about once a year (dump and restore), disk space.
- The database shares two cores and 3.8 GB with everything else on the server. The nightly sync
  writes 140,000 rows for three minutes at 06:00 UTC on the machine that serves requests.
- The Supabase dashboard's table editor is no longer there to look at production data.
- Two systems hold a user: Supabase (the account) and the VPS (the profile). It is already so in the
  code; it becomes so in the infrastructure.

**Risks:**

- **The server's disk is lost.** Covered for user data by the off-site copy, for the catalog by the
  sync. Until a restore has been done for real, it is not covered.
- **The database is exposed by mistake.** It must never publish a port nor join the `proxy` network;
  the compose file says so where it would be changed, and `devops-reviewer` reads any change to it.
- **Memory runs out.** The container has a limit and Postgres its settings, sized so that the other
  services keep what they use today.
- **A deploy restarts the database.** The rollout replaces the API and the web app only. A change to
  the `postgres` service recreates it: a few seconds of errors, so it is done on purpose, never as a
  side effect.
- **The Supabase project is paused** because it no longer sees database activity from us, and
  sign-in stops. See the second open decision.

## Alternatives considered

|                          | Leave as is | Supabase Pro                | Postgres on the VPS |
| ------------------------ | ----------- | --------------------------- | ------------------- |
| First read from disk     | stays       | fixed (1 GB of RAM or more) | fixed               |
| 30 ms per query          | stays       | stays                       | gone                |
| Backups                  | none        | daily, kept 7 days          | ours to run         |
| Project paused when idle | yes         | never                       | not applicable      |
| Cost                     | 0           | from 25 $ a month           | 0                   |
| What Jérémie operates    | nothing     | nothing                     | a database          |

- **Supabase Pro** is the right choice if operating a database is not wanted: it fixes the memory,
  the backups and the pausing in one payment. It keeps the 30 ms floor, so a route with one query
  stays near 35 ms, and the cache question comes back for the lists.
- **A managed Postgres elsewhere** has the same distance as Supabase, and a second provider.
- **A cache in the API** hides the distance for the lists that change once a day, not for a search,
  and it has to know when it is wrong (`backend-performance.md`, rule 7).

## Open decisions

These are Jérémie's. The implementation PR waits for them.

1. **Where the off-site copy goes.** An object storage bucket (a few cents a month for this size), a
   storage box, or a machine he already has. It decides the tool that sends it, which is a
   dependency of the server and so his call too.
2. **What keeps the Supabase project awake.** The documentation says a free project is paused
   without "database activity" and does not say whether sign-ins count. To find out before the
   cutover, or to avoid depending on the answer: a small daily query from the worker through the
   Supabase client, or the Pro plan for authentication alone.
3. **Which Postgres major version.** 17 is what CI and the local stack run, so what the budgets and
   the integration tests prove. 18 is what GlitchTip's container runs on the same server.
   Recommended: 17, and move when CI and the local stack do.
4. **When.** The cutover takes an hour of Jérémie's attention, rehearsal included, and no cut of the
   site.

## Evolution History

### 2027-01-02: Proposed

- Written after the production measures of 2027-01-02 and the discussion that followed (#396).
- Recommended over Supabase Pro because it is the only option that removes the 30 ms per query, and
  because the data that cannot be rebuilt is small.

## References

- #396 (this decision), #398 (what a broad search reads)
- [ADR-0032](./0032-card-search-architecture.md), Evolution History of 2027-01-02: the measures
- [ADR-0014](./0014-auth-api-proxied.md), [ADR-0033](./0033-local-jwt-verification.md): why
  authentication can stay where it is
- [ADR-0022](./0022-row-level-security.md): amended at the cutover
- [ADR-0026](./0026-reverse-proxy-traefik.md), [ADR-0031](./0031-job-queue-bullmq-redis.md): the
  server's topology, and the precedent of a stateful container on the internal network (Redis)
- [database.md](../deployment/database.md),
  [backend-performance.md](../agents/backend-performance.md)
- Supabase documentation, read 2027-01-02: [pricing](https://supabase.com/pricing),
  [compute and disk](https://supabase.com/docs/guides/platform/compute-and-disk),
  [project pausing](https://supabase.com/docs/guides/platform/free-project-pausing)

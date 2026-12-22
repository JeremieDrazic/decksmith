# @decksmith/e2e — journey tests

End-to-end (journey) tests that drive a real browser against the **assembled stack**: the built web
app, the built API, and a real local Postgres + auth from the Supabase local stack. They are the net
that unit tests and stories cannot be — they prove a whole journey still works once the pieces are
put together (#143 §6).

This package **imports nothing from the application's logic or UI** (architecture wall, ADR-0005).
It drives the browser and reaches the API over HTTP. Its one exception is `@decksmith/db`, used
solely to seed the test fixture — the same precedent as the §5 service integration tests.

## Run it locally

They need the stack running and are **not** part of `pnpm verify` or the pre-commit hook (too slow,
and they need the stack). Run the journeys a change touches before opening a PR, so CI is not the
first place a break shows.

```sh
supabase start                                   # the local stack (Postgres + auth)
pnpm --filter @decksmith/db db:migrate:deploy     # the schema
pnpm dev:app                                       # API on :3100 + web on :3101 (Playwright reuses them)
pnpm e2e                                            # seeds the test user, runs the journeys
```

`global-setup.ts` seeds (and first deletes) the test account on every run, so no manual cleanup is
needed. The run **refuses any non-local database or auth host** — journey tests never reach
production.

In CI the journeys run as their own required job on a fresh Supabase stack, building and starting
the servers themselves. On failure the Playwright trace, screenshots and HTML report are kept as
artefacts.

The card-viewer journey seeds only its reserved fixture IDs and covers per-print finishes, manual
activation without an initial renderer request, persisted automatic/hover preferences and static
fallback for unsupported materials. `E2E_WEB_PORT` (default 3101) and build-time `VITE_API_URL`
allow an isolated worktree's local servers; database/auth targets remain guarded to local hosts.

The compiled web server runs with `NODE_ENV=production`, including when started manually. Mixing
production bundles with development React can cause server-rendering failures.

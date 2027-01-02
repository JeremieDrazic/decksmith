# Pitfalls — Supabase

---

## Check `error.code`, not `error.message`

**Mistake:** `if (error.message.toLowerCase().includes('already registered')) { ... }`

**Why it's wrong:** Error messages from external SDKs can change between versions. This check can
break silently.

**Fix:** Always use `error.code` when available:

```typescript
if (error.code === 'user_already_exists') { ... }
```

Check the Supabase JS SDK docs for stable error codes.

---

## Keep Supabase error codes out of `packages/schema/errors/codes.ts`

**Mistake:** Adding Supabase-internal error codes (e.g. `user_already_exists`) to
`packages/schema/src/errors/codes.ts`.

**Why it's wrong:** `codes.ts` contains our **public API error codes** — the contract returned to
clients, used as i18n keys. Supabase error codes are infrastructure implementation details. Mixing
them breaks the separation of concerns.

**Fix:**

- Supabase error codes → `packages/db/src/supabase-error-codes.ts`
- Public API error codes → `packages/schema/src/errors/codes.ts`

---

## An aggregate over a whole table is not computed per request

**Mistake:** `GET /cards/sets` grouped all 104,000 prints and `GET /cards/keywords` counted the
keywords of all 35,000 cards, on every page load. Locally: 44 ms and 20 ms. In production: 2.6 to 12
s and 1.8 to 7.6 s (2027-01-02).

**Why it's wrong:** the production database is a small shared instance, about 60 times slower than a
development machine on a query that reads a whole table, because the table does not stay in its
memory. A query that reads by index is fine there; one that reads 233 MB is not. A local timing says
nothing about it: count **what the query reads** (`EXPLAIN (ANALYZE, BUFFERS)`: pages, not
milliseconds).

**Fix:** data that only the sync changes is computed by the sync and stored
([ADR-0032](../../adr/0032-card-search-architecture.md)): a column on the card, or a materialized
view refreshed by the worker (`refreshCardVocabularies`). Whatever writes cards or prints outside
the sync (a fixture, a script) calls that refresh afterwards. The views exist only in a database
built by the migrations (`db:migrate:deploy`): `db:push` does not create them. Check a new read-only
route on production data before calling it done: its server time is in the API logs.

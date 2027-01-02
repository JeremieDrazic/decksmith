# Backend performance

Read this before you write or change a query, a read route, or what the worker stores. The frontend
has its own page: [coding-rules.md](./coding-rules.md) § Re-renders.

**The incident behind this page (2027-01-02, `/cards` in production).** In one day: the edition list
took 2.6 to 12 s, a search on one edition 4 to 11 s, nearly every click paid 130 to 450 ms more than
it should, and each deploy cut the site for 33 s. Nothing was exotic and every check was green: each
of these was fast on a development machine. Five fixes later, they all came down to two facts about
the production database that a laptop hides:

- **It is far away.** Each query is a round trip over the network: about 30 ms before the database
  has done anything.
- **It keeps little in memory.** What a query reads for the first time comes from disk, at about 1
  ms per page. The same query again is fast, which is why a second try always looks fine.

A local database is on the same machine and holds everything in memory, so neither shows. The rules
below are how to see them anyway.

## Words

- **Round trip**: one question to the database and its answer. A request that makes three queries
  one after the other waits three round trips.
- **Page**: the unit a database reads from disk, 8 kB. A query's real cost is the number of pages it
  reads, whatever its duration on your machine.
- **Cold / warm**: cold is the first read, from disk. Warm is the same data read again from memory.
- **Server time**: the time between the API receiving a request and answering it (`responseTime` in
  its logs). It excludes the network between the browser and the server.

## The rules

1. **Count the round trips. One per request when it can be one.** Two queries that do not depend on
   each other are one statement, or at least run together (`Promise.all`), never one after the
   other. A query inside a loop (one per row) is never right: fetch the rows in one query. The
   edition list read a view, then a table: 140 to 205 ms. As one query: 70 to 160 ms.
2. **Judge a query by the pages it reads, not by its milliseconds.** Run it under
   `EXPLAIN (ANALYZE, BUFFERS)` on a database with the real volume and read `Buffers: shared hit` +
   `read`. A search that read 34,000 pages took 20 ms locally and 11 s in production. Two signs of
   trouble in a plan: `Rows Removed by Filter` in the tens of thousands, and a `Seq Scan` (the whole
   table read) on a big table for a request.
3. **Try a filter with its worst values.** The rarest and oldest one, then the broadest one. A
   filter with `ORDER BY … LIMIT` is the trap: the planner bets that the matching rows are spread
   evenly along the sort order and walks the sort index, testing the filter on each row. For an
   edition of 1995, newest first, that was every card. Select the matching rows first
   (`WITH … AS MATERIALIZED`), then sort and limit them (`searchCards`).
4. **Nothing is aggregated over a whole table for a request.** A list of distinct values, a count
   per value, a total: if only the sync changes the data, the sync computes the result and stores it
   (a column on the row, or a materialized view). Whatever writes the data refreshes it afterwards
   (`refreshCardVocabularies`).
5. **Read only what the response shows, from somewhere narrow.** A table is read by whole pages: a
   row that carries a drawing or a large JSON costs its full width even when the query selects two
   short columns. What a list needs belongs with the list (the edition view holds the set details,
   so the list never reads the table that stores the symbols).
6. **Connections to the database stay open.** Opening one costs several round trips. The pool keeps
   a few for good (`POOL_SIZE` in `packages/db`) and the API opens them before it takes traffic. A
   process that lives long closes its pool when it stops (`prisma.$disconnect()`), or it never
   exits.
7. **A cache comes last.** Walk down this ladder and stop at the first rung that works: fewer round
   trips (rule 1), fewer pages (rules 2, 3, 5), a result stored by whoever writes the data (rule 4),
   the browser's own cache (an `ETag`, or an address that changes with the content and is kept for
   ever, like the set symbols). A cache in the API's memory is the last rung: it needs someone who
   knows when it is wrong, and it goes through an ADR.
8. **Measure in production, and split by the pause before the request.** The average hides the two
   facts above. Compare the server time of the same route when it follows another request within a
   few seconds and when it comes after a pause: that is how the closed connections were found (30 ms
   against 130 to 450 ms). Then ask for something never asked before (another edition, another
   filter): that is the cold read. How to read the logs: [database.md](../deployment/database.md) §
   Reading production timings.

## Query budgets

The rules above are checked by a machine for the reads of the card browser, the way render budgets
check the screens. `query-budgets.integration.test.ts` in `packages/services` holds one row per
read: its name, a ceiling of statements, a ceiling of pages, the call. CI fails above a ceiling.

- **Statements** are exact and checked on any database with a real volume, so
  `pnpm test:integration` on a development database refuses a second query.
- **Pages** are checked in CI, on a synthetic catalog the size and shape of production's (35,000
  cards, 108,000 prints, 900 editions, one of them old and large), the same on every run. With the
  fix of the filtered search taken out, its row reads 35,420 pages against a ceiling of 800.
- `QUERY_BUDGET_REPORT=1 pnpm test:integration` prints the measures, on a copy of production too:
  that is the figure to give in a PR.

A new read gets its row in the same PR, with the worst values it can be asked (rule 3). Raising a
ceiling is a decision: the PR says why. Three rows read the whole table today (a broad filter, such
as one colour): their ceilings record a cost, they do not approve it (ADR-0032, 2027-01-02).

## Before you call a read route done

- [ ] How many round trips does one request make? Say the number in the PR.
- [ ] How many pages does it read, with the real volume, for its worst values (rule 3)? Give the
      figure in the PR's **Learned** section, before and after when you change a query.
- [ ] Does it aggregate over a whole table? Then it is the sync's job (rule 4).
- [ ] A raw-SQL query has its integration test on a real Postgres ([testing.md](./testing.md)), and
      the read has its row in the query budgets.
- [ ] After the deploy: its server time in the production logs, warm, after a pause, and on a value
      never asked before. A slowness found there is never closed with "it is a cold start": count
      the pages, find the cause.

## Where the details are

- Each incident, with its mistake and its fix:
  [pitfalls/supabase.md](../context/pitfalls/supabase.md).
- The search's design and its measures: [ADR-0032](../adr/0032-card-search-architecture.md),
  Evolution History.
- Deploying without a cut, and migrations that run while the previous version serves:
  [reverse-proxy.md](../deployment/reverse-proxy.md), [database.md](../deployment/database.md).

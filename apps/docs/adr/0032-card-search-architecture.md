# ADR-0032: Card Search Architecture

**Last Updated:** 2027-01-02  
**Status:** Active  
**Context:** Decksmith

---

## Context

Phase 3.3 introduces card search over the locally-synced Scryfall catalogue (~34,500 cards, ~400k
prints, refreshed once daily by the worker). Before writing any route we must settle three
architectural questions that shape the schema, the queries, and every future search feature:

1. **Scope** — the product wants a global "spotlight" search spanning cards, decks, collection,
   tags, keywords, rules and sets. Does that live behind one endpoint or several?
2. **The oracle/print mismatch** — search returns **one row per `Card`** (oracle identity), but
   three of the most-used filters (`rarity`, `finishes`/foil, release date) live on `CardPrint`,
   which has one row **per printing**. A card can be common in one set and rare in another. How do
   we filter an oracle-level result set by a print-level attribute without a slow or incoherent
   query?
3. **Indexing** — how full-text and prefix search are indexed in Postgres.

The data model already separates concerns cleanly (ADR-0029): `Card` holds oracle data, `CardPrint`
holds edition data, `CardFace` holds per-face oracle data — the last two both hang off `Card` by
`oracleId`. Card data is **public reference data** (no auth); decks and collection are **private,
user-owned** (auth + RLS). That security asymmetry is central to the scope decision.

This ADR covers the **data-model and boundary decisions**. The concrete index DDL (generated
`tsvector` column, `pg_trgm`, GIN) and the pagination strategy (offset vs keyset) are refined during
implementation and recorded in Evolution History as they land.

## Current Decision

**1. One search endpoint per resource; the global spotlight is a thin aggregator.**

Phase 3.3 ships **card search only**, under the versioned API:

- `GET /api/v1/cards/search` — full-text + filters, oracle-level results, paginated
- `GET /api/v1/cards/:oracleId` — card detail with all prints and faces
- `GET /api/v1/cards/:oracleId/prints` — all prints of a card (print-selection modal)
- `GET /api/v1/cards/autocomplete` — fast prefix search (< 200 ms)

Decks and collection get their **own** `search` endpoints when those features exist (Phases 6–7).
The **global spotlight** is a fan-out that queries the per-resource endpoints and merges results
client-side (or via a thin BFF endpoint later) — **never** a SQL `UNION` across public and private
data. Tags, keywords, rules and sets as spotlight sources are an acknowledged **future** target (see
"Global search — future scope").

**2. Targeted denormalization of low-cardinality print attributes onto `Card`.**

To keep card search a coherent **single-table** query, the worker denormalizes a small,
deliberately-bounded set of derived print attributes onto `Card` at sync time:

| New field              | Type        | Meaning                                                               |
| ---------------------- | ----------- | --------------------------------------------------------------------- |
| `Card.rarities`        | `String[]`  | Distinct rarities this card has been printed at                       |
| `Card.finishes`        | `String[]`  | Distinct finishes available across all prints (nonfoil, foil, etched) |
| `Card.firstReleasedAt` | `DateTime?` | Earliest print release date — for the "newest/oldest" sort            |

Plus two **display** fields added to `CardPrint` (not aggregates — real per-print data needed by the
print-selection modal and detail view):

| New field              | Type        | Meaning                                     |
| ---------------------- | ----------- | ------------------------------------------- |
| `CardPrint.releasedAt` | `DateTime?` | This printing's release date                |
| `CardPrint.setName`    | `String?`   | Human-readable set name (e.g. "Magic 2011") |

We **do not** denormalize `set` onto `Card` (`printedInSets[]`): filtering the oracle search by set
is a weak use case; "show all cards in set X" is naturally a _print/browse_ query and will be a
separate feature once a `Set` entity exists. We **do not** denormalize prices (volatile, per-print,
range-based — they stay on `CardPrint`).

**One print for several print-level filters** (amended 2027-01-02, see Evolution History). A list on
the card answers one print-level filter exactly: "printed in Lorwyn", "printed at rare". Two of them
together do not say that the same print is both. So when two or more of the edition, rarity and
finish filters are active, the search also requires one `CardPrint` that meets them all (an `EXISTS`
on `card_prints`, after the array conditions, which stay and stay index-backed). With a single
print-level filter the search still reads `cards` alone.

**The filter lists are precomputed by the sync too** (amended 2027-01-02, see Evolution History).
The edition list and the keyword list of the browser are aggregates over every print and every card.
They follow the same rule as the fields above: derived data that only the sync changes is computed
by the sync, not by a request. Each is a materialized view (`card_print_sets`,
`card_keyword_counts`): the stored result of the aggregate, refreshed by the worker at the end of a
sync (`refreshCardVocabularies` in `packages/db`). A request reads a few hundred rows. The edition
view also holds what the `sets` table says of each edition (name, type, parent, date, symbol
address), so the list is one query and the worker refreshes it after the sets sync too.

**3. Full-text via a generated `tsvector` column + GIN; prefix autocomplete separately indexed.**

Card search filters resolve against `cards` alone: `tsvector` GIN for text; array overlap (GIN) for
`colors` / `colorIdentity` / `keywords` / `rarities` / `finishes`; B-tree for `cmc` ranges; an
expression index for `legalities`. Exact index DDL and the offset-vs-keyset pagination choice are
finalized in implementation (Evolution History).

## Rationale

- **Separation of concerns.** One endpoint per resource keeps public reference data (cards) and
  private user data (decks, collection) on separate boundaries with separate auth and caching
  profiles. A single mega-search would couple incompatible security models.
- **Explicit data contracts.** A dedicated `CardSearchQuerySchema` (Zod, in `packages/schema`) makes
  the filter/sort/pagination surface an explicit, validated contract rather than ad-hoc query
  parsing.
- **Clarity over cleverness.** The denormalization makes the _entire_ filter set homogeneous — every
  filter is a scalar/array test on one table, one index strategy, one query plan. The alternative
  (oracle scan + `EXISTS` subqueries against prints) creates two query regimes in one statement,
  harder to reason about and to rank. The decisive argument is **model coherence, not raw speed** —
  at this scale a join would also meet the < 500 ms target; we optimize for a search model that is
  uniform and predictable, not for a benchmark.
- **Deterministic behavior & maintainability.** The aggregates are **fully reconstructible**: the
  worker recomputes them per `oracleId` on every sync (idempotent), so a re-sync repairs any drift —
  there is no permanently-corruptible derived state. This is the key mitigation that makes
  denormalization safe here.

## Trade-offs

**Benefits:**

- Card search is a single-table scan on `cards`; all filters share one index model.
- Clean, versioned, per-resource endpoints with independent auth/caching.
- Print-level display data (`releasedAt`, `setName`) unblocks the print-selection UX and
  release-date sorting.
- Denormalization is bounded and justified — a defensible senior decision, not reflexive
  duplication.

**Costs:**

- The worker becomes the owner of three derived fields — a small, bounded extension of the existing
  per-`oracleId` grouping in the sync path.
- Two new `CardPrint` fields require a sync change to populate (`released_at`, `set_name` from
  Scryfall).
- Global spotlight (tags/keywords/rules/sets) is deferred, not delivered in 3.3.

**Risks:**

- **Aggregate drift** if the sync writes prints without recomputing the parent aggregate. Mitigated
  by idempotent per-`oracleId` recomputation on every sync — a full re-sync always reconciles.
- **A stale list** if something writes cards, prints or sets and does not call
  `refreshCardVocabularies` afterwards: the edition and keyword lists then stay as of the last
  refresh (out of date, never wrong about what they held). The worker calls it after every sync, the
  test fixtures after they seed; `aggregate:once` in the worker recomputes them by hand.
- **Premature-optimization critique.** Defended by framing the decision as model coherence rather
  than performance; documented explicitly so the reasoning is auditable.
- Backfilling the new fields requires a one-off full re-sync after the schema migration (acceptable:
  the sync is idempotent and already run daily).

## Global search — future scope

The header spotlight is intended, eventually, to surface: **cards** (done here), **decks** and
**collection** (their own endpoints, Phases 6–7), **keywords** (`Card.keywords[]` surfaced as
concepts), **user tags** (`CardTag`, user-owned — distinct from Scryfall OracleTag/ArtTag, never to
be conflated), **sets** (requires a future `Set` entity), and **rules/rulings** (requires a new
Scryfall rulings sync flow). It will be implemented as a fan-out aggregator over per-resource
endpoints, never a cross-domain SQL union.

## Evolution History

### 2026-08-10: Initial decision

- Chose **per-resource search endpoints**; global spotlight = future fan-out aggregator. Phase 3.3
  scope = cards only (`/cards/search`, `/cards/:oracleId`, `/cards/:oracleId/prints`,
  `/cards/autocomplete`).
- Chose **targeted denormalization** of print attributes onto `Card` (`rarities[]`, `finishes[]`,
  `firstReleasedAt`) over normalized `EXISTS` joins — for single-table query coherence, with
  idempotent per-`oracleId` sync recomputation as the drift mitigation.
- Added `CardPrint.releasedAt` / `CardPrint.setName` for detail/print-selection display and
  release-date sorting.
- Deferred `set` denormalization (browse-by-set = future feature with a `Set` entity) and price
  denormalization (stays on `CardPrint`).
- Full-text via generated `tsvector` + GIN; exact index DDL and offset-vs-keyset pagination to be
  finalized in implementation.

### 2027-01-02: The displayed print follows the print-level filters

- A search row shows one print of its card (image, set, rarity, price). It was always the most
  recent one. With a filter on a print-level attribute that was misleading: the filter matches a
  card that has such a print at any time, so a search for Lorwyn (2007) showed Ponder under its 2026
  reprint, in another edition and at that reprint's price; a search for mythic cards showed a rare
  reprint.
- Now the displayed print is the most recent one **that matches the edition, rarity and finish
  filters**; without any of them, still the most recent of all. Only the `ORDER BY` of the
  displayed-print subquery changes: the search stays one row per card, on one table.
- The three are compared in that order (edition, then rarity, then finish).
- Not changed: the price shown is the print's regular EUR price, also under a foil filter.

### 2027-01-02: Several print-level filters need one print that meets them all

- The filters read independent lists on the card, so "Lorwyn + rare" matched a card that is common
  in Lorwyn and rare in another edition: 100 cards, of which 80 are rare in Lorwyn (local data).
  "Mythic + foil" matched 2,750 cards, 2,731 with a print that is both.
- With two or more of the edition, rarity and finish filters, the search now also requires one print
  that meets them all. The initial decision weighed this `EXISTS` against the lists and kept the
  lists for a single-table query; they are still what makes one filter fast and what narrows the
  cards before the `EXISTS` runs.
- Cost, measured on the local database (35,289 cards): the page query is unchanged (0.6 ms); the
  count query pays one index probe per card the lists let through. "Lorwyn + rare": 0.95 → 1.4 ms.
  The broadest combination, "common + nonfoil" (12,296 cards): 30 → 110 ms.
- The displayed print is then the one that meets them all: it sorts first in the order above.

### 2027-01-02: The edition and keyword lists are precomputed

- In production `GET /cards/sets` took 2.6 to 12 s and `GET /cards/keywords` 1.8 to 7.6 s, on every
  page load (server time, from the API logs). Each request aggregated a whole table: 104,000 prints
  (233 MB) for the editions, 35,000 cards (41 MB) for the keywords. The same queries take 44 ms and
  20 ms on a development machine, which is why nothing showed before production.
- #362 had made it worse: the browser stopped keeping the lists for an hour and asks on each visit
  whether they changed, and the server recomputed the whole list to answer.
- Now two materialized views hold the result, refreshed by the worker after a sync. Measured
  locally: 64 kB to read in place of 233 MB; the routes answer in 8 ms and 2 ms (69 ms and 19 ms
  before). The content of both lists is unchanged (902 editions, 327 keywords).
- **Rejected: an index on `card_prints.set_code`** (#200). It would shorten the edition aggregate,
  which would still walk 104,000 entries per request and fall back to the table right after a sync;
  no index helps the keyword count. **Rejected: a cache in the API's memory.** It empties at every
  deploy, and the first request after each one would wait for the full query again.
- The views are not Prisma models (Prisma does not manage them): created by a hand-written
  migration, read with `$queryRaw`, covered by the services' integration tests on a real Postgres.

### 2027-01-02: A filtered search starts from the cards that match

- In production a search on one edition took 4.2 s (Spider-Man) and 11 s (Ice Age) the first time,
  then 40 to 140 ms. The search sorts newest first and asks for twenty cards. Postgres chose to walk
  the cards in that order and test the edition on each one until it had twenty: for a set of 1995
  that is nearly every card, 34,000 pages (270 MB) read one by one. The index on `cards.sets` was
  not used. It bets that the matches are spread evenly along the sort order, and an edition is the
  opposite: all its cards share one date.
- Now the query has three steps: the cards that match (`matched`, from the filter's own index), the
  page of them in order, then the displayed print of those twenty. `matched` is `MATERIALIZED` so
  that Postgres cannot fold it back into the plan above. The total is counted on `matched` in the
  same statement: the filter is evaluated once where two queries evaluated it twice.
- Pages read for one search, page and count together, on the local copy of the data:

  | Search                          | Before | After |
  | ------------------------------- | -----: | ----: |
  | Edition of 1995, newest first   | 34,653 |   502 |
  | Edition of 2024, newest first   |  5,546 |   376 |
  | Text search, by relevance       |  5,586 |   786 |
  | Keyword and mana value, by name |  4,322 | 3,310 |
  | Rarity common (12,000 cards)    |  5,206 | 5,108 |
  | No filter                       |  5,329 | 5,329 |

  The results are the same: thirty pages compared (ten searches, three depths), same cards, same
  order, same displayed print.

- **Cost:** a broad filter sorts all its matches where the index walk found its page early. The
  count was already reading each of them, so the total read does not grow (rarity common above).
  With no filter nothing changes: `matched` is inlined and the sort index gives the page.
- A page past the last one has no row to carry the total: a second query counts, only then.
- **Rejected: a combined index** (edition and date). A GIN index on an array cannot also give a sort
  order. **Rejected: extended statistics.** They do not describe how an array's values follow
  another column. **Not treated here:** with no filter the total still reads the whole table (5,200
  pages) to count it.

### 2027-01-02: The edition list is one query

- `GET /cards/sets` still took 140 to 205 ms of server time in production, where the keyword list
  takes 30: it read the precomputed editions, then the `sets` table for their details. Two round
  trips to the database (about 30 ms each), the second with 900 codes as parameters, over a table
  that carries the symbols' drawings: 2.7 MB read for five short columns.
- The view now holds those five columns. One query, 32 pages (256 kB) where the two read 344. The
  response is the same, byte for byte (902 editions).
- The view only changes when it is refreshed, so the sets sync now refreshes it as well: on a day
  when the card dump did not change, the card sync is skipped and nothing else would carry a renamed
  set to the list. On a day when it did change, the lists are computed twice.
- **The migration** builds the new view beside the old one, then swaps them: the aggregate takes
  seconds in production and the old view stays readable meanwhile. Its first three columns keep
  their name and meaning, so the API version that serves during the deploy reads it unchanged.
- **Rejected: a join at request time.** One round trip too, but it still reads the 2.7 MB of the
  `sets` table on every call.

### 2027-01-02: The catalog total is stored, and what a broad filter costs

- The query budgets (`backend-performance.md`) showed that the default page of `/cards`, with no
  filter, read up to 5,300 pages: twenty cards cost about a hundred, the rest was the total above
  the grid, counted on every visit. The total of the whole catalog changes once a day, so the sync
  now stores it: `card_catalog_totals`, a materialized view of one row, refreshed with the two
  lists. The default page reads 120 pages on a copy of production (5,323 before).
- Between a write and the next refresh the total is the stored one. Only the sync writes cards, and
  it refreshes when it ends.
- **A broad filter still reads the whole table** (one colour, one rarity, a format: about 5,300
  pages). Measured: its twenty cards cost about 80 pages; the cost is the total, which has to visit
  every matching card, and they are spread over every page of a table whose rows are wide. With the
  table in memory that is 10 to 20 ms; from disk it is seconds (4.2 s seen in production).
- **Not done, and why.** A covering index (the filter columns beside the key) brings the count to
  about 1,000 pages, but the planner only takes it while the index stays under a quarter of the
  table, and ignored a wider one: the kind of plan that changes silently. A narrow search table
  would be robust at about 1,000 pages too, for a redesign of where the search reads. Neither gets
  under a second from disk. Keeping the 41 MB table in memory does, with no code: that is the
  database's location and size (#396), decided first.

## References

- [card-search.md](../specs/card-search.md) — feature spec (predates implementation; sync and
  multi-language sections are historical)
- [ADR-0029: Multi-face card modeling](0029-multi-face-card-modeling.md) — `Card` / `CardPrint` /
  `CardFace` split
- [ADR-0030: Worker database access](0030-worker-database-access.md) — worker writes reference
  tables via Prisma directly
- [ADR-0031: Job queue (BullMQ + Redis)](0031-job-queue-bullmq-redis.md) — the sync that will
  populate the new fields
- `packages/schema/src/card/` — existing DTOs (`CardResponseSchema`, `CardPrintResponseSchema`,
  `CardFaceSchema`, `CardImagesSchema`) to be reused; `CardSearchQuerySchema` to be added
- Follow-ups: #85 (`foil`→`finish` enum), #96 (bulk upsert perf), #105 (Scryfall-style search
  grammar)

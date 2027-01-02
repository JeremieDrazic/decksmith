-- The two reference lists of the card browser, precomputed (ADR-0032, 2027-01-02).
--
-- The edition list and the keyword list were aggregated from the whole of card_prints and cards on
-- every request: 2.6 to 12 s and 1.8 to 7.6 s on the production database. Cards and prints change
-- only when the worker syncs, so each list is now a materialized view: the result of the aggregate,
-- stored, and refreshed by the worker at the end of a sync (refreshCardVocabularies in
-- packages/db). A request reads a few hundred rows.
--
-- Not Prisma models: Prisma does not manage materialized views, so they are read with $queryRaw.
-- Each has a unique index, which REFRESH ... CONCURRENTLY needs to refresh without blocking readers.
-- Read and refreshed only by the role that creates them here (the API and the worker).

-- One row per edition that has at least one print, with a name and a date taken from its prints
-- (used when the sets table does not know the edition yet, ADR-0036).
CREATE MATERIALIZED VIEW "card_print_sets" AS
SELECT
    "set_code",
    max("set_name") AS "set_name",
    max("released_at") AS "released_at"
FROM "card_prints"
GROUP BY "set_code";

CREATE UNIQUE INDEX "card_print_sets_set_code_key" ON "card_print_sets" ("set_code");

-- One row per keyword, with the number of cards that carry it. The floor under which a keyword is
-- not offered stays in the service (listCardKeywords), so changing it needs no migration.
CREATE MATERIALIZED VIEW "card_keyword_counts" AS
SELECT
    trim("keyword") AS "keyword",
    count(*)::integer AS "card_count"
FROM "cards", unnest("keywords") AS "keyword"
WHERE nullif(trim("keyword"), '') IS NOT NULL
GROUP BY trim("keyword");

CREATE UNIQUE INDEX "card_keyword_counts_keyword_key" ON "card_keyword_counts" ("keyword");

-- Supabase opens every object of `public` to its REST roles. Nothing reads these views that way
-- (the front only talks to the API), so close them. A plain Postgres (CI) has no such roles.
DO $$ BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        REVOKE ALL ON "card_print_sets", "card_keyword_counts" FROM anon, authenticated;
    END IF;
END $$;

-- The number of cards in the catalog, precomputed (ADR-0032, 2027-01-02).
--
-- The card browser shows a total above its results. With no filter that total is the whole
-- catalog, and it was counted on every visit of the page: every card visited, up to 5,300 pages
-- read for a number that changes once a day. It is now a materialized view of one row, refreshed by
-- the worker with the two reference lists (refreshCardVocabularies in packages/db).
--
-- A filtered search still counts its own matches: only the unfiltered total is stored.
--
-- `only_row` is a constant. It exists for the unique index, which REFRESH ... CONCURRENTLY needs to
-- refresh without blocking readers. Like the two lists, the view is not a Prisma model and is read
-- with $queryRaw, by the role that creates it here.
CREATE MATERIALIZED VIEW "card_catalog_totals" AS
SELECT
    true AS "only_row",
    count(*)::integer AS "card_count"
FROM "cards";

CREATE UNIQUE INDEX "card_catalog_totals_only_row_key" ON "card_catalog_totals" ("only_row");

-- Supabase opens every object of `public` to its REST roles. Nothing reads this view that way.
DO $$ BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        REVOKE ALL ON "card_catalog_totals" FROM anon, authenticated;
    END IF;
END $$;

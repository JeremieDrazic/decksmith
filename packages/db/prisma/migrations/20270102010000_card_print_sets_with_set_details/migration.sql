-- The edition list reads one stored result (ADR-0032, 2027-01-02).
--
-- card_print_sets held the editions that have prints; the API then read the sets table for their
-- details, in a second query. That table carries the symbols' path data: 2.7 MB read to get five
-- short columns of 900 rows. The view now holds those columns too, so a request is one query that
-- reads about thirty pages (256 kB).
--
-- A materialized view's query cannot be altered. The new one is built under another name first:
-- the aggregate over card_prints takes seconds on the production database and the current view
-- stays readable meanwhile. Then it takes the place of the old one, which is instant.
--
-- The three existing columns keep their name and meaning (from the prints), so the version of the
-- API that serves during a deploy reads the new view unchanged.

CREATE MATERIALIZED VIEW "card_print_sets_next" AS
SELECT
    p."set_code",
    p."set_name",
    p."released_at",
    -- From the sets reference table (ADR-0036); all NULL for an edition it does not know yet.
    s."name" AS "reference_name",
    s."set_type",
    s."parent_set_code",
    s."released_at" AS "reference_released_at",
    s."icon_source_uri"
FROM (
    SELECT
        "set_code",
        max("set_name") AS "set_name",
        max("released_at") AS "released_at"
    FROM "card_prints"
    GROUP BY "set_code"
) p
LEFT JOIN "sets" s ON s."code" = p."set_code";

-- The drop waits for whatever holds the old view, and readers wait behind the drop. Only the
-- worker's daily refresh holds it for long (seconds, at 06:00 UTC): a deploy at that moment makes
-- the edition list wait that long, once. No lock_timeout here: it would turn that wait into a
-- failed migration, which Prisma then refuses to re-run until it is resolved by hand.
DROP MATERIALIZED VIEW "card_print_sets";
ALTER MATERIALIZED VIEW "card_print_sets_next" RENAME TO "card_print_sets";

-- REFRESH ... CONCURRENTLY needs a unique index.
CREATE UNIQUE INDEX "card_print_sets_set_code_key" ON "card_print_sets" ("set_code");

-- Supabase opens every object of `public` to its REST roles; nothing reads this view that way.
-- A plain Postgres (CI) has no such roles.
DO $$ BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        REVOKE ALL ON "card_print_sets" FROM anon, authenticated;
    END IF;
END $$;

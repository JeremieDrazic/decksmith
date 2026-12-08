-- =============================================================================
-- Card Search Indexes (full-text + trigram autocomplete)
-- =============================================================================
--
-- HOW TO APPLY
-- Applied automatically after every schema sync by the `db:push` script:
--   prisma db push && prisma db execute --file sql/card-search-indexes.sql
-- To run it on its own:
--   pnpm --filter @decksmith/db exec prisma db execute \
--     --file sql/card-search-indexes.sql --schema prisma/schema.prisma
--
-- WHY THIS FILE EXISTS (and isn't in schema.prisma)
-- Prisma can't express these objects: a GIN index over a `to_tsvector(...)`
-- EXPRESSION (full-text), and a trigram (`pg_trgm`) index. The array GIN indexes
-- it CAN express (colors / rarities / sets) live in schema.prisma.
--
-- `prisma db push` leaves these two alone: it doesn't introspect expression or
-- non-default-opclass indexes, so `migrate diff` reports no drift and won't drop
-- them (verified). The `db:push` script still replays this file after every push
-- so a fresh database / new environment gets the indexes, and because it's
-- idempotent (`IF NOT EXISTS`) re-running is free and safe.
--
-- NOTE FOR QUERIES: Postgres only uses the full-text index when the query
-- repeats the SAME expression. The card-search service must build its WHERE /
-- ORDER BY from exactly the weighted expression below.
-- =============================================================================

-- pg_trgm powers the trigram index used for substring autocomplete.
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- -----------------------------------------------------------------------------
-- Full-text search: name + type line + oracle text
-- -----------------------------------------------------------------------------
-- Weighted so a name match (A) outranks a type match (B) outranks a rules-text
-- match (C) — searching "bolt" surfaces "Lightning Bolt" before cards that only
-- mention "bolt" in their text.
--
-- Expression index (no stored column): Postgres computes and stores the tsvector
-- inside the index itself. Passing 'english' as a literal keeps to_tsvector
-- IMMUTABLE, which an index expression requires.
CREATE INDEX IF NOT EXISTS cards_fts_idx ON cards USING gin (
  (
    setweight(to_tsvector('english', coalesce(name, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(type_line, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(oracle_text, '')), 'C')
  )
);

-- -----------------------------------------------------------------------------
-- Autocomplete: case-insensitive substring match on name
-- -----------------------------------------------------------------------------
-- Trigram index on lower(name) so "bolt" matches "Lightning Bolt" (substring,
-- not just prefix) and small typos still hit. Supports lower(name) LIKE '%...%'.
CREATE INDEX IF NOT EXISTS cards_name_trgm_idx ON cards USING gin (lower(name) gin_trgm_ops);

-- -----------------------------------------------------------------------------
-- Browse sort order: newest-first (default) and alphabetical
-- -----------------------------------------------------------------------------
-- The browse view (no full-text query) still sorts + paginates the whole table.
-- Without a btree on the sort column, Postgres seq-scans all ~35k rows and sorts
-- them on disk for every page — the dominant cost of the browse path, and the
-- reason the first (cold) request is slow. A btree is pre-sorted, so "the 20
-- newest" / "the first 20 by name" is read straight off the index, no full scan.
--
-- The opclass MUST match the query's ORDER BY exactly for the index to be used:
--   - newest-first  → ORDER BY first_released_at DESC NULLS LAST, oracle_id ASC
--   - alphabetical  → ORDER BY name ASC, oracle_id ASC (btree default is ASC NULLS LAST)
-- `DESC NULLS LAST` can't be expressed in schema.prisma, so these live here with
-- the expression/trigram indexes rather than as @@index.
--
-- The trailing `oracle_id` is a deterministic tie-breaker, not decoration:
-- `first_released_at` has set-level granularity (200+ cards share one release
-- date), so without a unique second key Postgres gives tied rows an arbitrary,
-- unstable order — and LIMIT/OFFSET pagination would then duplicate or drop cards
-- across pages. `oracle_id` (the PK) makes the order total and repeatable; the
-- ORDER BY in `searchCards` carries the same tie-breaker so the index is used.
CREATE INDEX IF NOT EXISTS cards_first_released_at_idx
  ON cards (first_released_at DESC NULLS LAST, oracle_id);
CREATE INDEX IF NOT EXISTS cards_name_idx ON cards (name, oracle_id);

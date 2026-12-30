-- The MTG set reference table (ADR-0036): one row per Scryfall set, synced by the worker from
-- /sets. No foreign key from card_prints.set_code: the card dump and /sets sync in sequence, and a
-- print must never fail to load because its set arrived later. A few hundred rows, read whole by
-- the edition filter, so no secondary index. icon_paths holds one { d, evenOdd } object per <path>
-- (a path's fill rule decides whether its inner shapes are holes); it defaults to an empty array,
-- one state for "no icon", never NULL-or-empty.
CREATE TABLE "sets" (
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "set_type" TEXT NOT NULL,
    "parent_set_code" TEXT,
    "released_at" TIMESTAMP(3),
    "icon_view_box" TEXT,
    "icon_paths" JSONB NOT NULL DEFAULT '[]',
    "icon_source_uri" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sets_pkey" PRIMARY KEY ("code")
);

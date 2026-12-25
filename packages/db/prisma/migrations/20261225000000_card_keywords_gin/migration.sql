-- Array GIN index on cards.keywords, to back the keyword filter on /cards.
-- `keywords` is a higher-cardinality array (a card carries a few of ~180 Scryfall
-- keyword abilities), so unlike finish/identity it is genuinely index-worthy. The
-- default array_ops GIN opclass serves both the OR (`&&` overlap) and the AND
-- (`@>` contains) keyword queries, mirroring the colors/rarities/sets indexes.
CREATE INDEX "cards_keywords_idx" ON "cards" USING GIN ("keywords");

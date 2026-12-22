ALTER TABLE "user_preferences" ADD COLUMN "card_viewer" JSONB NOT NULL DEFAULT '{"automatic":false,"interaction":"drag"}';
ALTER TABLE "card_prints" ADD COLUMN "promo_types" JSONB;

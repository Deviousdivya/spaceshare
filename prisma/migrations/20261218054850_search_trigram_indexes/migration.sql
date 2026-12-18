-- Speeds up the ILIKE '%term%' searches used by space discovery.
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX "Space_title_trgm_idx" ON "Space" USING gin ("title" gin_trgm_ops);
CREATE INDEX "Space_city_trgm_idx" ON "Space" USING gin ("city" gin_trgm_ops);
CREATE INDEX "Space_description_trgm_idx" ON "Space" USING gin ("description" gin_trgm_ops);

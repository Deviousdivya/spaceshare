-- DropIndex
DROP INDEX "Space_city_trgm_idx";

-- DropIndex
DROP INDEX "Space_description_trgm_idx";

-- DropIndex
DROP INDEX "Space_title_trgm_idx";

-- AlterTable
ALTER TABLE "Booking" ADD COLUMN     "reminderSentAt" TIMESTAMP(3);

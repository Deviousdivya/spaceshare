/*
  Warnings:

  - You are about to drop the column `instantBook` on the `Space` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "Space_published_featured_idx";

-- AlterTable
ALTER TABLE "Space" DROP COLUMN "instantBook";

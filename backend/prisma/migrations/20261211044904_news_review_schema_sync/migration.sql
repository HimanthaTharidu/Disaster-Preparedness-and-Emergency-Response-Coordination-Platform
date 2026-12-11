/*
  Warnings:

  - You are about to drop the column `newsReviewId` on the `Notice` table. All the data in the column will be lost.
  - You are about to drop the `NewsReview` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "NewsReview" DROP CONSTRAINT "NewsReview_reviewedById_fkey";

-- DropForeignKey
ALTER TABLE "Notice" DROP CONSTRAINT "Notice_newsReviewId_fkey";

-- DropIndex
DROP INDEX "Notice_newsReviewId_key";

-- AlterTable
ALTER TABLE "Notice" DROP COLUMN "newsReviewId";

-- DropTable
DROP TABLE "NewsReview";

-- DropEnum
DROP TYPE "NewsReviewStatus";

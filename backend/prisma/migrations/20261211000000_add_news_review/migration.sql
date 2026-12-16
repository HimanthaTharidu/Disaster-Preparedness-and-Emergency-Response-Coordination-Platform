CREATE TYPE "NewsReviewStatus" AS ENUM ('pending', 'approved', 'rejected');

CREATE TABLE "NewsReview" (
  "id" UUID NOT NULL,
  "source" TEXT NOT NULL,
  "sourceUrl" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "summary" TEXT,
  "hazard" TEXT NOT NULL,
  "areas" TEXT[] NOT NULL,
  "status" "NewsReviewStatus" NOT NULL DEFAULT 'pending',
  "publishedAt" TIMESTAMP(3),
  "collectedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "reviewedAt" TIMESTAMP(3),
  "reviewedById" UUID,

  CONSTRAINT "NewsReview_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "NewsReview_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

ALTER TABLE "Notice" ADD COLUMN "newsReviewId" UUID;

CREATE UNIQUE INDEX "Notice_newsReviewId_key" ON "Notice"("newsReviewId");
CREATE INDEX "NewsReview_status_collectedAt_idx" ON "NewsReview"("status", "collectedAt");
CREATE INDEX "NewsReview_source_idx" ON "NewsReview"("source");
CREATE INDEX "NewsReview_hazard_idx" ON "NewsReview"("hazard");

ALTER TABLE "Notice" ADD CONSTRAINT "Notice_newsReviewId_fkey"
  FOREIGN KEY ("newsReviewId") REFERENCES "NewsReview"("id") ON DELETE SET NULL ON UPDATE CASCADE;

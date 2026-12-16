CREATE TYPE "NoticeStatus" AS ENUM ('draft', 'pending', 'approved', 'rejected');

CREATE TABLE "Notice" (
  "id" UUID NOT NULL,
  "hazard" TEXT NOT NULL,
  "severity" TEXT NOT NULL,
  "areas" TEXT[] NOT NULL,
  "translations" JSONB NOT NULL,
  "status" "NoticeStatus" NOT NULL DEFAULT 'draft',
  "createdById" UUID NOT NULL,
  "approvedById" UUID,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "submittedAt" TIMESTAMP(3),
  "approvedAt" TIMESTAMP(3),

  CONSTRAINT "Notice_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Notice_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "Notice_approvedById_fkey" FOREIGN KEY ("approvedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE INDEX "Notice_status_createdAt_idx" ON "Notice"("status", "createdAt");
CREATE INDEX "Notice_hazard_idx" ON "Notice"("hazard");

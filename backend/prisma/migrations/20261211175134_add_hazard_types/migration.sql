-- CreateTable
CREATE TABLE "HazardType" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "HazardType_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "HazardType_name_key" ON "HazardType"("name");

-- CreateIndex
CREATE UNIQUE INDEX "HazardType_slug_key" ON "HazardType"("slug");

-- CreateIndex
CREATE INDEX "HazardType_isActive_idx" ON "HazardType"("isActive");

-- Insert initial hazard types
INSERT INTO "HazardType" ("id", "name", "slug", "description", "isActive", "updatedAt")
VALUES
    (gen_random_uuid(), 'Flood', 'flood', 'Flooding caused by heavy rainfall, overflowing rivers, or coastal inundation.', true, CURRENT_TIMESTAMP),
    (gen_random_uuid(), 'Landslide', 'landslide', 'Movement of soil, rock, or debris down a slope.', true, CURRENT_TIMESTAMP),
    (gen_random_uuid(), 'Cyclone', 'cyclone', 'A severe rotating storm with strong winds and heavy rainfall.', true, CURRENT_TIMESTAMP),
    (gen_random_uuid(), 'Tsunami', 'tsunami', 'Large sea waves caused by underwater disturbances.', true, CURRENT_TIMESTAMP),
    (gen_random_uuid(), 'Drought', 'drought', 'An extended period of unusually low rainfall and water shortage.', true, CURRENT_TIMESTAMP),
    (gen_random_uuid(), 'Lightning', 'lightning', 'Hazards caused by lightning strikes during thunderstorms.', true, CURRENT_TIMESTAMP),
    (gen_random_uuid(), 'Fire', 'fire', 'Uncontrolled fires affecting buildings, forests, or other areas.', true, CURRENT_TIMESTAMP),
    (gen_random_uuid(), 'Other', 'other', 'Other hazards not covered by the listed categories.', true, CURRENT_TIMESTAMP);

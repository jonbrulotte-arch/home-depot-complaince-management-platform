-- Scheduled UPS tracking refresh (Admin › Settings › UPS tracking)
ALTER TABLE "SiteSettings" ADD COLUMN "upsRefreshMinutes" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "SiteSettings" ADD COLUMN "upsRefreshNextAt" TIMESTAMP(3);
ALTER TABLE "SiteSettings" ADD COLUMN "upsRefreshLastAt" TIMESTAMP(3);
ALTER TABLE "SiteSettings" ADD COLUMN "upsRefreshLastOk" BOOLEAN;
ALTER TABLE "SiteSettings" ADD COLUMN "upsRefreshLastMsg" TEXT;

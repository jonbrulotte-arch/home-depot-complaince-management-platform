import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiPermission } from "@/lib/auth-guard";
import { parseJson } from "@/lib/api";
import { audit } from "@/lib/audit";
import { firstSyncAt, isUpsRefreshFrequency } from "@/lib/logistics/sync-schedule";

const schema = z.object({ minutes: z.number().int().refine(isUpsRefreshFrequency, "Pick a refresh frequency from the list") });

/** Sets how often the server refreshes UPS tracking on its own (0 = off). */
export async function PUT(req: Request) {
  const guard = await requireApiPermission("admin.settings");
  if (guard.error) return guard.error;
  const body = await parseJson(req, schema);
  if (body.error) return body.error;
  const { minutes } = body.data;
  const current = await prisma.siteSettings.findUnique({ where: { id: "site" }, select: { upsRefreshLastAt: true } });
  const schedule = { upsRefreshMinutes: minutes, upsRefreshNextAt: firstSyncAt(minutes, current?.upsRefreshLastAt ?? null, new Date()) };
  await prisma.siteSettings.upsert({
    where: { id: "site" },
    create: { id: "site", ...schedule, updatedById: guard.user.id },
    update: { ...schedule, updatedById: guard.user.id },
  });
  await audit(guard.user.id, "settings.upsSchedule", "SiteSettings", "site", { minutes });
  return NextResponse.json({ minutes, nextAt: schedule.upsRefreshNextAt });
}

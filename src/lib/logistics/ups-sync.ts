import { prisma } from "@/lib/prisma";
import { audit } from "@/lib/audit";
import { refreshUpsTracking, upsConfigured } from "./ups";
import { followingSyncAt, scheduledRecheckMinutes, UPS_SCHEDULED_LIMIT, upsRefreshSummary } from "./sync-schedule";

// The scheduled UPS tracking refresh (Admin › Settings › UPS tracking › Refresh schedule). Checked every
// minute by the server's scheduler (scheduler.ts); a run is claimed with one conditional UPDATE, like the
// WMS sync, so only one process runs it, and a run that fails waits for the next interval.

/** Claims the scheduled refresh when it is due: its frequency when this caller should run it now, else null */
async function claimDueRefresh(now: Date): Promise<number | null> {
  const s = await prisma.siteSettings.findUnique({ where: { id: "site" }, select: { upsRefreshMinutes: true } });
  if (!s || s.upsRefreshMinutes <= 0 || !(await upsConfigured())) return null;
  const claimed = await prisma.siteSettings.updateMany({
    where: { id: "site", upsRefreshMinutes: s.upsRefreshMinutes, OR: [{ upsRefreshNextAt: null }, { upsRefreshNextAt: { lte: now } }] },
    data: { upsRefreshNextAt: followingSyncAt(s.upsRefreshMinutes, now) },
  });
  return claimed.count === 1 ? s.upsRefreshMinutes : null;
}

/** Runs the scheduled refresh if it is due; records the result on SiteSettings (and failures in the App Log) */
export async function runScheduledUpsRefresh(now = new Date()): Promise<{ ran: boolean; ok?: boolean; message?: string }> {
  const minutes = await claimDueRefresh(now);
  if (minutes === null) return { ran: false };
  try {
    const r = await refreshUpsTracking({ recheckMinutes: scheduledRecheckMinutes(minutes), limit: UPS_SCHEDULED_LIMIT });
    const message = upsRefreshSummary(r);
    await prisma.siteSettings.update({ where: { id: "site" }, data: { upsRefreshLastAt: now, upsRefreshLastOk: true, upsRefreshLastMsg: message } });
    return { ran: true, ok: true, message };
  } catch (e) {
    const message = (e instanceof Error ? e.message : "The UPS tracking refresh failed").slice(0, 1000);
    await prisma.siteSettings.update({ where: { id: "site" }, data: { upsRefreshLastAt: now, upsRefreshLastOk: false, upsRefreshLastMsg: message } });
    await audit(null, "logistics.upsScheduledFailed", "SiteSettings", "site", { error: message });
    return { ran: true, ok: false, message };
  }
}

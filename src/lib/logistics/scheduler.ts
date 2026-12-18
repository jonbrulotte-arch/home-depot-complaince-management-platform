import { runScheduledWmsSync } from "./wms-sync";
import { runScheduledUpsRefresh } from "./ups-sync";

// The server's scheduled jobs (Admin › Settings): the WMS sync and the UPS tracking refresh. Started once
// per Node.js server by src/instrumentation.ts; checks every minute whether either is due.

const TICK_MS = 60_000;
const JOBS = [
  { name: "wms-sync", run: runScheduledWmsSync },
  { name: "ups-refresh", run: runScheduledUpsRefresh },
];
const g = globalThis as unknown as { logisticsScheduler?: ReturnType<typeof setInterval> };

/** Starts the once-a-minute check in this server process (once, however often it is called) */
export function startScheduler() {
  if (g.logisticsScheduler) return;
  let running = false;
  const tick = async () => {
    if (running) return;
    running = true;
    try {
      for (const job of JOBS) {
        try {
          const r = await job.run();
          if (r.ran) console.log(`[${job.name}] ${r.ok ? r.message : `failed: ${r.message}`}`);
        } catch (e) {
          console.error(`[${job.name}] check failed:`, e instanceof Error ? e.message : e);
        }
      }
    } finally {
      running = false;
    }
  };
  g.logisticsScheduler = setInterval(() => void tick(), TICK_MS);
  g.logisticsScheduler.unref?.();
  setTimeout(() => void tick(), 15_000).unref?.();
}

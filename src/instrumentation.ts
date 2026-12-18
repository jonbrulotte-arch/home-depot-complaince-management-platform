// Runs once when a Next.js server starts. Starts the scheduled jobs check, the WMS sync and the UPS
// tracking refresh (Node.js runtime only; set WMS_SCHEDULER=off to keep a process from running them).
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || process.env.WMS_SCHEDULER === "off" || process.env.NEXT_PHASE === "phase-production-build") return;
  const { startScheduler } = await import("./lib/logistics/scheduler");
  startScheduler();
}

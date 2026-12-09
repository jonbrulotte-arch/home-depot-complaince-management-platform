import { describe, expect, it } from "vitest";
import {
  firstSyncAt,
  followingSyncAt,
  isSyncFrequency,
  isUpsRefreshFrequency,
  scheduledRecheckMinutes,
  syncFrequencyLabel,
  syncSummary,
  UPS_REFRESH_OPTIONS,
  upsRefreshSummary,
  WMS_SYNC_OPTIONS,
} from "@/lib/logistics/sync-schedule";

const now = new Date("2026-11-17T15:00:00Z");

describe("WMS sync schedule", () => {
  it("offers off and fixed frequencies only", () => {
    expect(WMS_SYNC_OPTIONS[0].minutes).toBe(0);
    expect(isSyncFrequency(60)).toBe(true);
    expect(isSyncFrequency(7)).toBe(false);
    expect(syncFrequencyLabel(60)).toBe("Every hour");
  });
  it("starts now, or one interval after the last scheduled sync", () => {
    expect(firstSyncAt(0, null, now)).toBeNull();
    expect(firstSyncAt(60, null, now)).toEqual(now);
    expect(firstSyncAt(60, new Date("2026-11-17T14:30:00Z"), now)).toEqual(new Date("2026-11-17T15:30:00Z"));
    expect(firstSyncAt(15, new Date("2026-11-17T14:30:00Z"), now)).toEqual(now);
    expect(followingSyncAt(240, now)).toEqual(new Date("2026-11-17T19:00:00Z"));
  });
  it("summarises a sync", () => {
    expect(syncSummary({ rows: 1204, created: 12, updated: 1192, skipped: [] })).toBe("Synced 1,204 WMS line(s): 12 new, 1,192 updated");
    expect(syncSummary({ rows: 3, created: 0, updated: 2, skipped: [{}] })).toBe("Synced 3 WMS line(s): 0 new, 2 updated, 1 skipped");
  });
});

describe("UPS tracking refresh schedule", () => {
  it("offers off and the same fixed frequencies as the WMS sync", () => {
    expect(UPS_REFRESH_OPTIONS[0]).toEqual({ minutes: 0, label: "Off (refresh by hand)" });
    expect(UPS_REFRESH_OPTIONS.map((o) => o.minutes)).toEqual(WMS_SYNC_OPTIONS.map((o) => o.minutes));
    expect(isUpsRefreshFrequency(30)).toBe(true);
    expect(isUpsRefreshFrequency(45)).toBe(false);
  });
  it("rechecks numbers a little under the interval, between 10 minutes and an hour", () => {
    expect(scheduledRecheckMinutes(15)).toBe(10);
    expect(scheduledRecheckMinutes(30)).toBe(25);
    expect(scheduledRecheckMinutes(60)).toBe(55);
    expect(scheduledRecheckMinutes(1440)).toBe(55);
  });
  it("summarises a refresh", () => {
    expect(upsRefreshSummary({ numbers: 1640, checked: 600, errors: 3, remaining: 40 })).toBe("Checked 600 of 1,640 UPS number(s), 3 with errors, 40 left for the next run");
    expect(upsRefreshSummary({ numbers: 12, checked: 0, errors: 0, remaining: 0 })).toBe("Checked 0 of 12 UPS number(s)");
  });
});

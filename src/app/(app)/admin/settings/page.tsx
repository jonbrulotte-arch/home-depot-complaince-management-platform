import { prisma } from "@/lib/prisma";
import { requirePagePermission } from "@/lib/auth-guard";
import { BrandingSettings } from "./branding-settings";
import { ReportPeriodSettings } from "./report-period-settings";
import { PublicDashboardSettings } from "./public-dashboard-settings";
import { EmailSettings } from "./email-settings";
import { mailConfig } from "@/lib/mail";
import { SopSettings } from "./sop-settings";
import { WmsReportSettings } from "./wms-report-settings";
import { UpsSettings } from "./ups-settings";
import { ChannelSettings, WarehouseSettings } from "./warehouse-settings";
import { formatDateTime } from "@/lib/utils";
import { getTimeZone } from "@/lib/time-zone-server";

export default async function SettingsPage() {
  await requirePagePermission("admin.settings");
  const s = await prisma.siteSettings.findUnique({ where: { id: "site" }, select: { brandingEnabled: true, siteName: true, logoContentType: true, updatedAt: true, reportPeriodBasis: true, publicDashboardToken: true, wmsReportUrl: true, wmsSyncMinutes: true, wmsSyncNextAt: true, wmsSyncLastAt: true, wmsSyncLastOk: true, wmsSyncLastMessage: true, upsClientId: true, upsClientSecret: true, upsTestMode: true, upsRefreshMinutes: true, upsRefreshNextAt: true, upsRefreshLastAt: true, upsRefreshLastOk: true, upsRefreshLastMsg: true } });
  const mail = mailConfig();
  const tz = await getTimeZone();
  const [sops, roles, warehouses, channels] = await Promise.all([
    prisma.sopDocument.findMany({ orderBy: [{ sortOrder: "asc" }, { title: "asc" }], select: { id: true, title: true, fileName: true, size: true, roleIds: true, updatedAt: true } }),
    prisma.role.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.warehouse.findMany({ orderBy: [{ sortOrder: "asc" }, { prefix: "asc" }], select: { id: true, prefix: true, name: true, shipFromName: true, address: true } }),
    prisma.channel.findMany({ orderBy: [{ sortOrder: "asc" }, { code: "asc" }], select: { id: true, code: true, name: true } }),
  ]);
  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-sm text-gray-500 mt-1">Platform-wide settings.</p>
      </div>
      <ReportPeriodSettings initial={s?.reportPeriodBasis ?? "RECEIVED_MONTH"} />
      <PublicDashboardSettings initialToken={s?.publicDashboardToken ?? null} />
      <WmsReportSettings
        initial={s?.wmsReportUrl ?? null}
        initialMinutes={s?.wmsSyncMinutes ?? 0}
        nextAt={s?.wmsSyncMinutes && s.wmsSyncNextAt ? formatDateTime(s.wmsSyncNextAt, tz) : null}
        last={s?.wmsSyncLastAt ? { at: formatDateTime(s.wmsSyncLastAt, tz), ok: s.wmsSyncLastOk !== false, message: s.wmsSyncLastMessage ?? "" } : null}
      />
      <WarehouseSettings warehouses={warehouses} />
      <ChannelSettings channels={channels} />
      <UpsSettings
        initial={{ clientId: s?.upsClientId ?? null, hasSecret: Boolean(s?.upsClientSecret), testMode: s?.upsTestMode ?? false }}
        schedule={{
          minutes: s?.upsRefreshMinutes ?? 0,
          nextAt: s?.upsRefreshMinutes && s.upsRefreshNextAt ? formatDateTime(s.upsRefreshNextAt, tz) : null,
          last: s?.upsRefreshLastAt ? { at: formatDateTime(s.upsRefreshLastAt, tz), ok: s.upsRefreshLastOk !== false, message: s.upsRefreshLastMsg ?? "" } : null,
        }}
      />
      <SopSettings sops={sops.map((x) => ({ ...x, updatedAt: x.updatedAt.toISOString() }))} roles={roles} />
      <EmailSettings configured={Boolean(mail.config)} sender={mail.config?.sender ?? (process.env.MS_GRAPH_SENDER?.trim() || null)} missing={mail.missing} />
      <BrandingSettings
        initial={{
          enabled: s?.brandingEnabled ?? false,
          siteName: s?.siteName ?? "",
          logoUrl: s?.logoContentType ? `/api/branding/logo?v=${s.updatedAt.getTime()}` : null,
        }}
      />
    </div>
  );
}

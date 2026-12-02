import { NextResponse, type NextRequest } from "next/server";
import { requireApiPermission } from "@/lib/auth-guard";
import { audit } from "@/lib/audit";
import { getBranding } from "@/lib/branding";
import { fiscalMonthOf, loadInsights } from "@/lib/insights-data";
import { issueReportFileName, issueReportSections, parseIssueSelection } from "@/lib/insights-issues-report";
import { issuesReportPdf } from "@/lib/insights-issues-pdf";
import { formatDateTime } from "@/lib/utils";
import { getTimeZone } from "@/lib/time-zone-server";

/**
 * Reports & Insights › Issues as a PDF for the page's time frame (range, from, to): ?programs=all for every
 * program combined, else program codes separated by commas (`none` for issues with no program), a section each.
 */
export async function GET(req: NextRequest) {
  const guard = await requireApiPermission("insights.view");
  if (guard.error) return guard.error;
  const q = req.nextUrl.searchParams;
  const get = (k: string) => q.get(k)?.trim().slice(0, 100) || undefined;
  // Every issue, whatever the page's program: the choice here says which to report
  const data = await loadInsights({ range: get("range"), from: get("from"), to: get("to") });
  const selection = parseIssueSelection(q.get("programs")?.slice(0, 500), data.programs);
  if (!selection) return NextResponse.json({ error: "Choose all programs or at least one program" }, { status: 400 });
  const sections = issueReportSections(data.issues, selection, data.programs);
  const timeFrame = data.frame.key === "all" ? "All time" : data.frame.label;
  const programsLabel = selection.mode === "all" ? "All programs combined" : sections.map((s) => s.title).join(", ");
  // Issue numbers link to the Issue Log for those who can open it, at the address the site was opened at
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? req.nextUrl.host;
  const proto = req.headers.get("x-forwarded-proto") ?? req.nextUrl.protocol.replace(/:$/, "");
  const issueUrl = guard.user.permissions.has("issues.view") ? (id: string) => `${proto}://${host}/issues/${id}` : undefined;
  const buffer = await issuesReportPdf(
    sections,
    { timeFrame, months: data.frame.months, monthOf: fiscalMonthOf, programsLabel, by: guard.user.name, generated: formatDateTime(new Date(), await getTimeZone()), issueUrl },
    (await getBranding()).siteName,
  );
  await audit(guard.user.id, "insights.issuesPdf", "Insights", null, { timeFrame, programs: selection.mode === "all" ? "all" : selection.codes.join(","), issues: sections.reduce((t, s) => t + s.issues.length, 0) });
  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${issueReportFileName(selection, timeFrame)}"`,
    },
  });
}

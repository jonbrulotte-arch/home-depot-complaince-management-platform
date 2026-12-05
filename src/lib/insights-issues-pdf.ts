import { issueInsights, type InsightIssue } from "@/lib/insights";
import { ISSUE_SEVERITIES, ISSUE_STATUSES, issueLabel } from "@/lib/issues";
import { pdfText } from "@/lib/issue-pdf";
import { C, MARGIN, createPdf, money } from "@/lib/summary-pdf-layout";
import { columnChart, count } from "@/lib/pdf-charts";
import type { IssueReportSection } from "@/lib/insights-issues-report";
import { formatUtcDate } from "@/lib/utils";

// Reports & Insights › Issues as a PDF report: all programs combined, or a section per program chosen
// (after a page comparing them). Each section has the Issues tab's figures for the time frame: totals,
// issues per month and open issues by age, the breakdowns, expected vs. assessed fines, the costliest
// issues, those past their follow-up date and every issue logged in the frame.

const dollars = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`;
const n = (v: number) => v.toLocaleString("en-US");
/** A row saying a table is empty, the text in its widest column (the title) */
const none = (columns: number, text: string, at = 1) => Array.from({ length: columns }, (_, i) => (i === at ? text : ""));
const signed = (v: number) => (v > 0 ? `+${money(v)}` : v < 0 ? `-${money(-v)}` : money(0));

export async function issuesReportPdf(
  sections: IssueReportSection[],
  context: { timeFrame: string; months: number[]; monthOf: (d: Date) => number; programsLabel: string; by: string; generated: string; issueUrl?: (id: string) => string },
  siteName: string,
): Promise<Buffer> {
  const title = "Issues report";
  const { doc, width, heading, table, statBoxes, finish } = createPdf({ title, creator: siteName, layout: "landscape" });
  const ins = (issues: InsightIssue[]) => issueInsights(issues, context.months, context.monthOf);

  doc.font("Helvetica-Bold").fontSize(20).fillColor(C.text).text(title, MARGIN, MARGIN);
  doc.moveDown(0.2);
  doc.font("Helvetica").fontSize(9).fillColor(C.muted).text(pdfText(`Time frame: ${context.timeFrame}   ·   Programs: ${context.programsLabel}`), { width });
  doc.text(pdfText(`${siteName} · generated ${context.generated} by ${context.by}`), { width });
  doc
    .fontSize(8)
    .text(
      "Issues count in the month of their issue date. Expected fines are the estimated maximum fines typed on the issues; assessed is THD's offsets on the issues' POs in the compliance data so far. Open issues by age and past their follow-up date cover every open issue, whatever its date.",
      { width },
    );

  // The disclaimer: these are estimates until THD's compliance data for the period is in
  const disclaimer =
    "Pre-compliance review estimates. The expected fines in this report are our own estimates, made before The Home Depot's compliance review. The real financial impact will be known once The Home Depot supplies its compliance data for the relevant period; until then, assessed amounts cover only what THD has reported so far.";
  doc.moveDown(0.6);
  const boxTop = doc.y;
  const textH = doc.font("Helvetica").fontSize(9).heightOfString(`Disclaimer: ${disclaimer}`, { width: width - 24 });
  doc.roundedRect(MARGIN, boxTop, width, textH + 16, 4).fillAndStroke("#FFFBEB", "#FCD34D");
  doc.font("Helvetica-Bold").fontSize(9).fillColor(C.amber).text("Disclaimer: ", MARGIN + 12, boxTop + 8, { width: width - 24, continued: true });
  doc.font("Helvetica").fillColor("#78350F").text(disclaimer);
  doc.x = MARGIN;
  doc.y = boxTop + textH + 22;

  // Several programs: compare them first, then a section each
  if (sections.length > 1) {
    heading("Programs compared", context.timeFrame);
    const row = (label: string, issues: InsightIssue[], bold = false) => {
      const s = ins(issues);
      return [
        { text: pdfText(label), bold },
        n(s.total),
        s.open ? { text: n(s.open), color: C.red } : "0",
        s.avgDaysToResolve === null ? "—" : s.avgDaysToResolve.toFixed(1),
        dollars(s.estimated.expected),
        money(s.estimated.assessed),
        money(s.linkedOffsets),
        s.overdue.length ? { text: n(s.overdue.length), color: C.red } : "0",
      ];
    };
    const union = [...new Map(sections.flatMap((x) => x.issues).map((i) => [i.id, i])).values()];
    table(
      [
        { header: "Program", width: 3 },
        { header: "Issues", width: 1, align: "right" },
        { header: "Still open", width: 1, align: "right" },
        { header: "Avg days to resolve", width: 1.4, align: "right" },
        { header: "Expected fines", width: 1.4, align: "right" },
        { header: "Assessed (estimated issues)", width: 1.7, align: "right" },
        { header: "Offsets on all their POs", width: 1.7, align: "right" },
        { header: "Past follow-up", width: 1.2, align: "right" },
      ],
      [...sections.map((x) => row(x.title, x.issues)), row("All selected", union, true)],
      { boldLast: true },
    );
  }

  sections.forEach((section, index) => {
    if (sections.length > 1 || index > 0) doc.addPage();
    else doc.moveDown(0.6);
    const s = ins(section.issues);
    const top = sections.length > 1 ? MARGIN : doc.y;
    doc.font("Helvetica-Bold").fontSize(16).fillColor(C.text).text(pdfText(section.title), MARGIN, top);
    doc.font("Helvetica").fontSize(9).fillColor(C.muted).text(pdfText(context.timeFrame), { width });
    doc.moveDown(0.5);
    statBoxes([
      ["Issues logged", n(s.total), C.text],
      ["Still open", n(s.open), s.open ? C.red : C.text],
      ["Avg days to resolve", s.avgDaysToResolve === null ? "—" : s.avgDaysToResolve.toFixed(1), C.text],
      ["Expected fines", `${dollars(s.estimated.expected)} (${n(s.estimated.issues)})`, C.text],
      ["Assessed on their POs", money(s.estimated.assessed), s.estimated.assessed ? C.red : C.text],
      ["Past follow-up date", n(s.overdue.length), s.overdue.length ? C.red : C.text],
    ]);

    // Charts: issues logged per month (oldest first) and open issues by age
    const half = (width - 24) / 2;
    if (doc.y + 190 > doc.page.height - MARGIN - 18) doc.addPage();
    const chartTop = doc.y + 8;
    columnChart(doc, MARGIN, chartTop, half, 170, "Issues logged per month", [...s.byMonth].reverse().map((m) => ({ label: m.label, value: m.count })), count);
    columnChart(doc, MARGIN + half + 24, chartTop, half, 170, "Open issues by age (any date)", s.aging.map((a) => ({ label: a.label, value: a.count })), count);
    doc.y = chartTop + 180;
    doc.x = MARGIN;

    // Breakdowns, each with the section's total
    type G = { label: string; count: number; open: number; estimated: number; offsets: number };
    const cells = (g: Pick<G, "count" | "open" | "estimated" | "offsets">) => [n(g.count), n(g.open), g.estimated ? dollars(g.estimated) : "—", g.offsets ? money(g.offsets) : "—"];
    const total = { count: s.total, open: s.open, estimated: section.issues.filter((i) => context.months.includes(context.monthOf(i.issueDate))).reduce((t, i) => t + (i.estimatedFine ?? 0), 0), offsets: s.linkedOffsets };
    const breakdown = (titleText: string, first: string, gs: G[]) => {
      heading(titleText);
      table(
        [
          { header: first, width: 4 },
          { header: "Issues", width: 1, align: "right" },
          { header: "Open", width: 1, align: "right" },
          { header: "Expected fines", width: 1.5, align: "right" },
          { header: "Assessed on POs", width: 1.5, align: "right" },
        ],
        gs.length ? [...gs.map((g) => [pdfText(g.label), ...cells(g)]), ["Total", ...cells(total)]] : [none(5, "No issues in this time frame", 0)],
        { boldLast: gs.length > 0 },
      );
    };
    breakdown("By category", "Category", s.byCategory);
    breakdown("By team responsible", "Team", s.byTeam);
    breakdown("By severity", "Severity", s.bySeverity.map((r) => ({ ...r, label: ISSUE_SEVERITIES[r.key as keyof typeof ISSUE_SEVERITIES] ?? r.label })));
    breakdown("By status", "Status", s.byStatus.map((r) => ({ ...r, label: ISSUE_STATUSES[r.key as keyof typeof ISSUE_STATUSES]?.label ?? r.label })));

    const ref = (i: { id: string; number: number }) => (context.issueUrl ? { text: issueLabel(i.number), link: context.issueUrl(i.id) } : issueLabel(i.number));
    heading("Expected vs. assessed fines", "estimate on the issue against THD's offsets on its POs so far");
    table(
      [
        { header: "Issue", width: 1 },
        { header: "Title", width: 4 },
        { header: "Status", width: 1.1 },
        { header: "POs found", width: 1, align: "right" },
        { header: "Expected", width: 1.2, align: "right" },
        { header: "Assessed", width: 1.2, align: "right" },
        { header: "Assessed - expected", width: 1.5, align: "right" },
      ],
      s.fineRows.length
        ? [
            ...s.fineRows.map((r) => [
              ref(r),
              pdfText(r.title),
              ISSUE_STATUSES[r.status].label,
              `${n(r.posFound)} of ${n(r.poCount)}`,
              r.estimatedFine === null ? "No estimate" : dollars(r.estimatedFine),
              r.offsets ? money(r.offsets) : "—",
              r.estimatedFine === null ? "—" : { text: signed(r.offsets - r.estimatedFine), color: r.offsets > r.estimatedFine ? C.red : C.body },
            ]),
            ["", "Issues with an estimate", "", "", dollars(s.estimated.expected), money(s.estimated.assessed), signed(s.estimated.difference)],
          ]
        : [none(7, "No issue in this time frame has an estimate or offsets on its POs yet.")],
      { boldLast: s.fineRows.length > 0 },
    );

    heading("Costliest issues", "most offsets on their POs");
    table(
      [
        { header: "Issue", width: 1 },
        { header: "Title", width: 4.5 },
        { header: "Date", width: 1.1 },
        { header: "Status", width: 1.1 },
        { header: "Violations", width: 1, align: "right" },
        { header: "Offsets", width: 1.3, align: "right" },
      ],
      s.costliest.length
        ? s.costliest.map((r) => [ref(r), pdfText(r.title), formatUtcDate(r.issueDate), ISSUE_STATUSES[r.status].label, n(r.violations), { text: money(r.offsets), color: C.red }])
        : [none(6, "No issues in this time frame have POs with offsets yet.")],
    );

    heading("Past their follow-up date", "open issues, any date");
    table(
      [
        { header: "Issue", width: 1 },
        { header: "Title", width: 4.5 },
        { header: "Follow-up date", width: 1.3 },
        { header: "Team", width: 2 },
        { header: "Status", width: 1.1 },
      ],
      s.overdue.length
        ? s.overdue.map((r) => [ref(r), pdfText(r.title), { text: r.followUpDate ? formatUtcDate(r.followUpDate) : "—", color: C.red }, pdfText(r.team ?? "—"), ISSUE_STATUSES[r.status].label])
        : [none(5, "No open issue is past its follow-up date.")],
    );

    const logged = section.issues.filter((i) => context.months.includes(context.monthOf(i.issueDate))).sort((a, b) => b.issueDate.getTime() - a.issueDate.getTime() || b.number - a.number);
    // Keep the heading with its first rows
    if (doc.y + 120 > doc.page.height - MARGIN - 18) doc.addPage();
    heading("Issues logged", `${n(logged.length)} in the time frame, newest first`);
    table(
      [
        { header: "Issue", width: 1 },
        { header: "Date", width: 1.1 },
        { header: "Title", width: 3.6 },
        { header: "Category", width: 1.8 },
        { header: "Severity", width: 1.1 },
        { header: "Status", width: 1 },
        { header: "Team", width: 1.6 },
        { header: "POs", width: 0.8, align: "right" },
        { header: "Expected", width: 1.1, align: "right" },
        { header: "Assessed", width: 1.1, align: "right" },
      ],
      logged.length
        ? logged.map((i) => [
            ref(i),
            formatUtcDate(i.issueDate),
            pdfText(i.title),
            pdfText(i.category),
            ISSUE_SEVERITIES[i.severity],
            ISSUE_STATUSES[i.status].label,
            pdfText(i.team ?? "—"),
            n(i.poCount),
            i.estimatedFine === null ? "—" : dollars(i.estimatedFine),
            i.offsets ? money(i.offsets) : "—",
          ])
        : [none(10, "No issues logged in this time frame.", 2)],
    );
  });

  return finish(pdfText(`${title} · ${context.programsLabel} · ${context.timeFrame}`));
}

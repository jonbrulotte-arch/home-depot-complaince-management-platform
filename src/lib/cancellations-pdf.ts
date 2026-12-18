import { fiscalLabel } from "@/lib/fiscal";
import { DISPUTE_STATUS_LABELS } from "@/lib/disputes";
import { pdfText } from "@/lib/issue-pdf";
import { C, MARGIN, createPdf, money } from "@/lib/summary-pdf-layout";
import { barChart, columnChart } from "@/lib/pdf-charts";
import { CANCEL_SOURCE_LABELS, cancelTotals, groupCancellations, type CancelGroup, type CancelRow, programLabel } from "@/lib/cancellations";

// Reports & Insights › Cancellations as a PDF report: the filters, headline figures, charts by month
// and SKU, the breakdowns and the cancellations themselves. Charts are single-series bars in the
// platform's blue on a recessive grid, each with its own scale (never two measures on one axis).

const DETAIL_ROWS = 300;

export async function cancellationsPdf(
  rows: CancelRow[],
  context: { timeFrame: string; program: string | null; filters: [string, string][]; all: CancelRow[]; by: string; generated: string },
  siteName: string,
): Promise<Buffer> {
  const { doc, width, heading, table, statBoxes, finish } = createPdf({ title: "Cancellations: financial impact", creator: siteName, layout: "landscape" });
  const t = cancelTotals(rows);
  const everything = cancelTotals(context.all);

  // Title and what the report covers
  doc.font("Helvetica-Bold").fontSize(20).fillColor(C.text).text("Cancellations: financial impact", MARGIN, MARGIN);
  doc.moveDown(0.2);
  const scope = [`Time frame: ${context.timeFrame}`, `Program: ${context.program ?? "All programs"}`, ...context.filters.map(([k, v]) => `${k}: ${v}`)].join("   ·   ");
  doc.font("Helvetica").fontSize(9).fillColor(C.muted).text(pdfText(scope), { width });
  doc.text(pdfText(`${siteName} · generated ${context.generated} by ${context.by}`), { width });
  doc.moveDown(0.8);

  statBoxes([
    ["Cancellations", `${t.rows.toLocaleString("en-US")} (${t.pos.toLocaleString("en-US")} POs)`, C.text],
    ["Units cancelled", t.units.toLocaleString("en-US"), C.text],
    ["Order value lost", money(t.value), C.text],
    ["THD offsets", money(t.offsets), t.offsets ? C.red : C.text],
    ["Recovered · net", `${money(t.recovered)} · ${money(t.net)}`, t.recovered ? C.green : C.text],
    ["Estimated fines", money(t.estimatedFines), C.text],
  ]);
  if (everything.rows !== t.rows) {
    doc
      .font("Helvetica")
      .fontSize(8.5)
      .fillColor(C.amber)
      .text(
        `The time frame and filters leave out ${(everything.rows - t.rows).toLocaleString("en-US")} of ${everything.rows.toLocaleString("en-US")} cancellations: ${money(everything.value - t.value)} of ${money(everything.value)} order value. All cancellations recorded: ${money(everything.value)} order value, ${money(everything.offsets)} THD offsets.`,
        MARGIN,
        doc.y,
        { width },
      );
    doc.moveDown(0.4);
  }
  doc
    .font("Helvetica")
    .fontSize(8)
    .fillColor(C.muted)
    .text(
      "Order value is the cancelled units at POM's unit cost (sales lost); THD offsets are THD's Fill Rate charges for them, less what disputes recovered for the net. Each row counts in its PO's create month from POM.",
      MARGIN,
      doc.y,
      { width },
    );

  // Charts: order value and THD offsets by month (two charts, two scales), and the top SKUs
  const months = groupCancellations(rows, (r) => (r.month ? String(r.month) : null), (k) => (k === "—" ? "No date" : fiscalLabel(Number(k))), "key").filter((g) => g.key !== "—");
  const half = (width - 24) / 2;
  if (doc.y + 204 > doc.page.height - MARGIN - 18) doc.addPage();
  const top = Math.max(doc.y + 14, MARGIN);
  columnChart(doc, MARGIN, top, half, 170, "Order value cancelled by month", months.map((g) => ({ label: g.label, value: g.value })));
  columnChart(doc, MARGIN + half + 24, top, half, 170, "THD offsets by month", months.map((g) => ({ label: g.label, value: g.offsets })));
  doc.y = top + 190;
  doc.x = MARGIN;

  const skus = groupCancellations(rows, (r) => r.ourSku ?? r.thdSku, (k) => {
    const r = rows.find((x) => (x.ourSku ?? x.thdSku) === k);
    return r ? [r.ourSku, r.description].filter(Boolean).join(" · ") : k;
  }).filter((g) => g.key !== "—");
  doc.addPage();
  barChart(doc, MARGIN, MARGIN, width, "Top SKUs by order value cancelled", skus.slice(0, 12).map((g) => ({ label: g.label, value: g.value })));

  // Breakdowns
  const cells = (g: Pick<CancelGroup, "rows" | "units" | "value" | "offsets" | "recovered" | "net" | "estimatedFines">) => [
    g.rows.toLocaleString("en-US"),
    g.units.toLocaleString("en-US"),
    money(g.value),
    money(g.offsets),
    money(g.recovered),
    money(g.net),
    g.estimatedFines ? money(g.estimatedFines) : "—",
  ];
  /** A breakdown table; `total` adds the selection's totals (not for overlapping groups such as sources) */
  const groupTable = (title: string, first: string, gs: CancelGroup[], total = true) => {
    heading(title);
    const body = gs.map((g) => [pdfText(g.label), ...cells(g)]);
    table(
      [
        { header: first, width: 4 },
        { header: "Count", width: 1.1, align: "right" },
        { header: "Units", width: 1, align: "right" },
        { header: "Order value", width: 1.6, align: "right" },
        { header: "THD offsets", width: 1.5, align: "right" },
        { header: "Recovered", width: 1.4, align: "right" },
        { header: "Net offsets", width: 1.5, align: "right" },
        { header: "Est. fines", width: 1.3, align: "right" },
      ],
      gs.length ? (total ? [...body, ["Total", ...cells(t)]] : body) : [["Nothing in this selection", "", "", "", "", "", "", ""]],
      { boldLast: total && gs.length > 0 },
    );
  };
  groupTable("By vendor # and PO reason code (POM)", "Vendor # · reason code", groupCancellations(rows, (r) => (r.vendorNumber || r.reasonCode ? `Vendor ${r.vendorNumber ?? "?"} · reason ${r.reasonCode ?? "?"}` : "Not in POM")));
  groupTable("By program", "Program", groupCancellations(rows, programLabel));
  groupTable("By team responsible", "Team", groupCancellations(rows, (r) => r.team ?? "Not assigned"));
  groupTable("By destination (top 15)", "Store/DC", groupCancellations(rows, (r) => r.destination).slice(0, 15), false);
  groupTable("By root cause (top 15)", "Root cause", groupCancellations(rows, (r) => r.rootCause ?? "Not recorded").slice(0, 15), false);
  groupTable(
    "By source and scope",
    "Source / scope",
    [...groupCancellations(rows, (r) => r.sources.map((s) => CANCEL_SOURCE_LABELS[s])), ...groupCancellations(rows, (r) => (r.wholePo ? "Whole PO cancelled" : "SKU line cancelled"))],
    false,
  );

  // The cancellations, largest impact first
  doc.addPage();
  const detail = [...rows].sort((a, b) => b.value + b.net - (a.value + a.net));
  heading("Cancellations", detail.length > DETAIL_ROWS ? `The ${DETAIL_ROWS} with the largest impact of ${detail.length.toLocaleString("en-US")}; the Excel export has them all` : `${detail.length.toLocaleString("en-US")}, largest impact first`);
  table(
    [
      { header: "Month", width: 1 },
      { header: "PO", width: 1.3 },
      { header: "SKU", width: 3.4 },
      { header: "Store/DC", width: 0.9 },
      { header: "POM", width: 1 },
      { header: "Units", width: 0.8, align: "right" },
      { header: "Order value", width: 1.3, align: "right" },
      { header: "THD offset", width: 1.2, align: "right" },
      { header: "Dispute", width: 1.2 },
      { header: "Team / cause", width: 2.4 },
    ],
    detail.slice(0, DETAIL_ROWS).map((r) => [
      r.month ? fiscalLabel(r.month) : "—",
      r.poNumber,
      pdfText([r.ourSku, r.thdSku ? `THD ${r.thdSku}` : null, r.description].filter(Boolean).join(" · ") || (r.wholePo ? "Whole PO" : "—")),
      r.destination ?? "—",
      pdfText(r.pomStatus ? `${r.pomStatus}${r.wholePo ? " (PO)" : ""}` : "—"),
      r.units ? r.units.toLocaleString("en-US") : "—",
      r.value ? money(r.value) : "—",
      r.offsets ? { text: money(r.offsets), color: C.red } : "—",
      r.disputeStatus ? DISPUTE_STATUS_LABELS[r.disputeStatus] : r.offsets ? "Not disputed" : "—",
      pdfText([r.team, r.rootCause, ...r.issues.map((i) => `ISS-${String(i.number).padStart(4, "0")}`)].filter(Boolean).join(" · ") || "—"),
    ]),
  );
  return finish(pdfText(`Cancellations: financial impact · ${context.timeFrame}`));
}

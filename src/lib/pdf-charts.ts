import { pdfText } from "@/lib/issue-pdf";
import { C, createPdf, money } from "@/lib/summary-pdf-layout";

// Charts for the PDF reports (Reports & Insights › Cancellations and Issues): single-series bars in the
// platform's blue on a recessive grid, each with its own scale (never two measures on one axis), with
// direct labels only on the peak and the latest column.

type Doc = ReturnType<typeof createPdf>["doc"];

const BAR = C.blue;
const GRID = "#E5E7EB";

/** Dollars, short: $136k, $1.2M */
export const shortMoney = (v: number) => (v >= 1_000_000 ? `$${(v / 1_000_000).toFixed(1)}M` : v >= 1_000 ? `$${Math.round(v / 1_000)}k` : `$${Math.round(v)}`);
/** A count */
export const count = (v: number) => Math.round(v).toLocaleString("en-US");

/** A "nice" axis maximum: 1, 2 or 5 times a power of ten at or above the largest value */
function niceMax(v: number): number {
  if (v <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  return [1, 2, 5, 10].map((m) => m * p).find((m) => m >= v) ?? v;
}

/** Columns by month (or any ordered label), at x/y within w×h; `format` labels the axis and the peak and latest columns */
export function columnChart(doc: Doc, x: number, y: number, w: number, h: number, title: string, data: { label: string; value: number }[], format: (v: number) => string = shortMoney) {
  doc.font("Helvetica-Bold").fontSize(10).fillColor(C.text).text(title, x, y, { width: w, lineBreak: false });
  const plotTop = y + 20;
  const plotH = h - 44;
  const axisW = 40;
  const plotX = x + axisW;
  const plotW = w - axisW;
  let max = niceMax(Math.max(0, ...data.map((d) => d.value)));
  // Counts get a whole-number middle gridline
  if (format === count && max % 2) max *= 2;
  if (!data.some((d) => d.value > 0)) {
    doc.moveTo(plotX, plotTop + plotH).lineTo(plotX + plotW, plotTop + plotH).lineWidth(0.75).strokeColor("#9CA3AF").stroke();
    doc.font("Helvetica").fontSize(8).fillColor(C.muted).text(data.length ? "None in this selection" : "Nothing in this selection", plotX, plotTop + plotH / 2 - 4, { width: plotW, align: "center" });
    return;
  }
  // Grid: baseline, middle and top, labeled on the left
  for (const f of [0, 0.5, 1]) {
    const gy = plotTop + plotH - plotH * f;
    doc.moveTo(plotX, gy).lineTo(plotX + plotW, gy).lineWidth(f === 0 ? 0.75 : 0.5).strokeColor(f === 0 ? "#9CA3AF" : GRID).stroke();
    doc.font("Helvetica").fontSize(7).fillColor(C.muted).text(format(max * f), x, gy - 3.5, { width: axisW - 6, align: "right", lineBreak: false });
  }
  const slot = plotW / data.length;
  const barW = Math.max(3, Math.min(28, slot - 4));
  const peak = data.reduce((m, d, i) => (d.value > data[m].value ? i : m), 0);
  data.forEach((d, i) => {
    const bh = max ? (plotH * d.value) / max : 0;
    const bx = plotX + slot * i + (slot - barW) / 2;
    const by = plotTop + plotH - bh;
    if (bh > 0) doc.roundedRect(bx, by, barW, bh, Math.min(2, barW / 2)).fill(BAR);
    if (d.value > 0 && (i === peak || i === data.length - 1)) doc.font("Helvetica-Bold").fontSize(7).fillColor(C.text).text(format(d.value), bx - 14, by - 10, { width: barW + 28, align: "center", lineBreak: false });
    // Month labels: all when they fit, else every other one
    if (data.length <= 12 || i % 2 === 0) doc.font("Helvetica").fontSize(6.5).fillColor(C.muted).text(d.label.replace(" 20", " '"), plotX + slot * i - 4, plotTop + plotH + 4, { width: slot + 8, align: "center", lineBreak: false });
  });
}

/** Horizontal bars, largest first, each labeled with its value at the bar's end; moves doc.y below the chart */
export function barChart(doc: Doc, x: number, y: number, w: number, title: string, data: { label: string; value: number }[], format: (v: number) => string = money) {
  doc.font("Helvetica-Bold").fontSize(12).fillColor(C.text).text(title, x, y, { width: w });
  const labelW = Math.min(300, w * 0.38);
  const plotX = x + labelW + 8;
  const plotW = w - labelW - 8 - 70;
  const rowH = 20;
  const top = y + 24;
  const max = Math.max(0, ...data.map((d) => d.value)) || 1;
  data.forEach((d, i) => {
    const ry = top + i * rowH;
    doc.font("Helvetica").fontSize(8).fillColor(C.body).text(pdfText(d.label), x, ry + 4, { width: labelW, height: rowH - 4, ellipsis: true, lineBreak: false });
    const bw = (plotW * d.value) / max;
    if (bw > 0) doc.roundedRect(plotX, ry + 3, Math.max(bw, 1.5), rowH - 7, 2).fill(BAR);
    doc.font("Helvetica-Bold").fontSize(8).fillColor(C.text).text(format(d.value), plotX + bw + 6, ry + 4, { width: 70, lineBreak: false });
  });
  doc.moveTo(plotX, top - 2).lineTo(plotX, top + data.length * rowH).lineWidth(0.75).strokeColor("#9CA3AF").stroke();
  doc.y = top + data.length * rowH + 10;
  doc.x = x;
}

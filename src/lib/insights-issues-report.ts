import type { InsightIssue } from "@/lib/insights";

// Reports & Insights › Issues as a PDF: which programs to report on, the sections that gives and the
// file's name. Pure (the route loads, `insights-issues-pdf.ts` writes).

/** Issues logged under no program */
export const NO_PROGRAM_KEY = "none";
export const NO_PROGRAM_LABEL = "No program";

export type IssueReportSelection = { mode: "all" } | { mode: "programs"; codes: string[] };

/**
 * The `programs` query: "all" (every program combined), else program codes separated by commas
 * (`none` for issues with no program), in the programs' order; unknown codes are dropped. Nothing
 * valid left reads as null.
 */
export function parseIssueSelection(param: string | null | undefined, programs: { code: string }[]): IssueReportSelection | null {
  const raw = (param ?? "").trim();
  if (!raw) return null;
  if (raw.toLowerCase() === "all") return { mode: "all" };
  const asked = new Set(raw.split(",").map((s) => s.trim()).filter(Boolean));
  const codes = [...programs.map((p) => p.code), NO_PROGRAM_KEY].filter((c) => asked.has(c));
  return codes.length ? { mode: "programs", codes } : null;
}

export interface IssueReportSection {
  /** A program code, `none`, or `all` */
  key: string;
  title: string;
  issues: InsightIssue[];
}

/** One section with every issue combined, or one per program chosen */
export function issueReportSections(issues: InsightIssue[], selection: IssueReportSelection, programs: { code: string; name: string }[]): IssueReportSection[] {
  if (selection.mode === "all") return [{ key: "all", title: "All programs", issues }];
  return selection.codes.map((code) =>
    code === NO_PROGRAM_KEY
      ? { key: code, title: NO_PROGRAM_LABEL, issues: issues.filter((i) => !i.programCode) }
      : { key: code, title: programs.find((p) => p.code === code)?.name ?? code, issues: issues.filter((i) => i.programCode === code) },
  );
}

const fileSafe = (s: string) => s.replace(/[^A-Za-z0-9]+/g, "_").replace(/^_+|_+$/g, "");

/**
 * The file name: Issues_Report_<programs>_<time frame>.pdf, e.g. Issues_Report_All_Programs_FY2026.pdf,
 * Issues_Report_US_DFC_Mar_2026_Nov_2026.pdf or Issues_Report_US_DFC_US_RDC_….pdf; more than three
 * programs are counted (4_Programs).
 */
export function issueReportFileName(selection: IssueReportSelection, timeFrame: string): string {
  const who =
    selection.mode === "all"
      ? "All_Programs"
      : selection.codes.length > 3
        ? `${selection.codes.length}_Programs`
        : selection.codes.map((c) => (c === NO_PROGRAM_KEY ? "No_Program" : fileSafe(c))).join("_");
  return `Issues_Report_${who}_${fileSafe(timeFrame) || "All_time"}.pdf`;
}

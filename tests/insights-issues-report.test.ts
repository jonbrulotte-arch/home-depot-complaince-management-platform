import { describe, expect, it } from "vitest";
import type { InsightIssue } from "@/lib/insights";
import { issueReportFileName, issueReportSections, parseIssueSelection } from "@/lib/insights-issues-report";

const programs = [
  { code: "US_DS", name: "US Drop Ship" },
  { code: "US_RDC", name: "US Rapid Deployment Center" },
  { code: "US_DFC", name: "US Direct Fulfillment Center" },
  { code: "US_TRANS", name: "US Transportation" },
];
const issue = (id: string, programCode: string | null) => ({ id, programCode }) as InsightIssue;

describe("Issues report PDF", () => {
  it("reads all programs combined, or the programs asked for in the programs' order", () => {
    expect(parseIssueSelection("all", programs)).toEqual({ mode: "all" });
    expect(parseIssueSelection("US_DFC,none, US_DS,BOGUS", programs)).toEqual({ mode: "programs", codes: ["US_DS", "US_DFC", "none"] });
    expect(parseIssueSelection("BOGUS", programs)).toBeNull();
    expect(parseIssueSelection("", programs)).toBeNull();
  });

  it("gives one combined section, or one per program (none = issues with no program)", () => {
    const issues = [issue("a", "US_DS"), issue("b", "US_DFC"), issue("c", null), issue("d", "US_DS")];
    expect(issueReportSections(issues, { mode: "all" }, programs)).toEqual([{ key: "all", title: "All programs", issues }]);
    const sections = issueReportSections(issues, { mode: "programs", codes: ["US_DS", "US_RDC", "none"] }, programs);
    expect(sections.map((s) => [s.title, s.issues.map((i) => i.id)])).toEqual([
      ["US Drop Ship", ["a", "d"]],
      ["US Rapid Deployment Center", []],
      ["No program", ["c"]],
    ]);
  });

  it("names the file for the programs and the time frame", () => {
    expect(issueReportFileName({ mode: "all" }, "Mar 2026 – Nov 2026")).toBe("Issues_Report_All_Programs_Mar_2026_Nov_2026.pdf");
    expect(issueReportFileName({ mode: "programs", codes: ["US_DFC"] }, "Nov 2026")).toBe("Issues_Report_US_DFC_Nov_2026.pdf");
    expect(issueReportFileName({ mode: "programs", codes: ["US_DS", "none"] }, "All time")).toBe("Issues_Report_US_DS_No_Program_All_time.pdf");
    expect(issueReportFileName({ mode: "programs", codes: ["US_DS", "US_RDC", "US_DFC", "US_TRANS"] }, "All time")).toBe("Issues_Report_4_Programs_All_time.pdf");
  });
});

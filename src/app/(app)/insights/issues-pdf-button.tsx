"use client";

import { useState } from "react";
import { FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { NO_PROGRAM_KEY, NO_PROGRAM_LABEL } from "@/lib/insights-issues-report";

/**
 * Reports & Insights › Issues › Export PDF: all programs combined, or the programs ticked (a section
 * each, after a page comparing them), for the page's time frame.
 */
export function IssuesPdfButton({ programs, frameQuery, frameLabel, current }: { programs: { code: string; name: string; issues: number }[]; /** range/from/to of the page */ frameQuery: string; frameLabel: string; /** The page's program, ticked to start with */ current: string | null }) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"all" | "programs">(current ? "programs" : "all");
  const [picked, setPicked] = useState<string[]>(current ? [current] : []);
  const href = `/api/insights/issues-pdf?${frameQuery}${frameQuery ? "&" : ""}programs=${encodeURIComponent(mode === "all" ? "all" : picked.join(","))}`;
  const ready = mode === "all" || picked.length > 0;
  const toggle = (code: string) => setPicked((p) => (p.includes(code) ? p.filter((c) => c !== code) : programs.map((x) => x.code).filter((c) => c === code || p.includes(c))));
  const option = (value: "all" | "programs", label: string, hint: string) => (
    <label className={cn("flex cursor-pointer items-start gap-3 rounded-lg border p-3", mode === value ? "border-blue-600 bg-blue-50/50" : "border-gray-200 hover:bg-gray-50")}>
      <input type="radio" name="issues-pdf-mode" checked={mode === value} onChange={() => setMode(value)} className="mt-0.5 h-4 w-4 accent-blue-600" />
      <span>
        <span className="block text-sm font-medium text-gray-900">{label}</span>
        <span className="block text-xs text-gray-500">{hint}</span>
      </span>
    </label>
  );

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <FileText className="h-4 w-4 mr-1.5" />
        Export PDF
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Export the Issues report</DialogTitle>
            <DialogDescription>{frameLabel}: the time frame chosen above. Choose what the PDF covers.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            {option("all", "All programs combined", "One report of every issue logged, whatever its program.")}
            {option("programs", "Individual programs", "A section for each program you tick, after a page comparing them.")}
            {mode === "programs" && (
              <div className="space-y-1 rounded-lg border border-gray-200 p-3">
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-medium text-gray-500">Programs</span>
                  <span className="space-x-3">
                    <button type="button" className="text-blue-600 hover:underline" onClick={() => setPicked(programs.map((p) => p.code))}>
                      Select all
                    </button>
                    <button type="button" className="text-blue-600 hover:underline" onClick={() => setPicked([])}>
                      Clear
                    </button>
                  </span>
                </div>
                {programs.map((p) => (
                  <label key={p.code} className="flex cursor-pointer items-center gap-2 rounded px-1 py-1 text-sm text-gray-700 hover:bg-gray-50">
                    <input type="checkbox" checked={picked.includes(p.code)} onChange={() => toggle(p.code)} className="h-4 w-4 rounded border-gray-300 accent-blue-600" />
                    <span className="flex-1">{p.code === NO_PROGRAM_KEY ? NO_PROGRAM_LABEL : p.name}</span>
                    <span className="text-xs text-gray-400">{p.issues} issue{p.issues === 1 ? "" : "s"}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            {ready ? (
              <Button asChild>
                <a href={href} onClick={() => setOpen(false)}>
                  <FileText className="h-4 w-4 mr-1.5" />
                  Download
                </a>
              </Button>
            ) : (
              <Button disabled>Download</Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

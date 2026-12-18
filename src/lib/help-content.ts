import type { Permission } from "@/lib/permissions";

// Help & Docs content (/help). Plain data so the page can filter topics by role and search them;
// **text** in a string is shown bold. Keep it in step with the app when a screen changes.

export type HelpBlock =
  | { h: string }
  | { p: string }
  | { steps: string[] }
  | { list: string[] }
  | { terms: [string, string][] }
  | { note: string };

export interface HelpTopic {
  id: string;
  title: string;
  summary: string;
  /** Shown to roles with any of these permissions; every signed-in user when absent */
  anyOf?: Permission[];
  blocks: HelpBlock[];
}

export const HELP_TOPICS: HelpTopic[] = [
  {
    id: "getting-started",
    title: "Getting started",
    summary: "What the platform does, who can see what, and how months work.",
    blocks: [
      {
        p: "This platform replaces the monthly THD compliance workbook. Each month you import The Home Depot's SPM exports, review every violation, dispute the ones THD got wrong, and publish a scorecard. Everything you import stays searchable by PO afterwards.",
      },
      { h: "Where things are" },
      {
        list: [
          "**Dashboard**: offsets over the last 12 months, the rolling 12-month total and the latest scorecard.",
          "**Scorecards**: every published scorecard.",
          "**Compliance Reports**: one report per month, where the work happens (import, review, disputes, scorecard).",
          "**Disputes**: every dispute across reports, by deadline.",
          "**PO Lookup**: any PO, SKU, tracking #, PRO #, BOL #, TMS shipment ID, ASN doc trace ID or chargeback Package ID.",
          "**Issue Log**: problems with POs as they happen (what went wrong, actions, consequences, people, HD Support tickets), linked to the compliance data for those POs.",
          "**Scorecard Feedback**: the warehouse team's comments on each violation of a published scorecard.",
          "**Summarizer**: one summary of several published reports, exported as a PDF.",
          "**Help & Docs**: this page. At the bottom of the contents, **SOPs for your role** has the PDF of each SOP (standard operating procedure) for your role to download.",
        ],
      },
      { p: "The menu only shows what your role allows, and you start on the first page your role can open. If something you need is missing, ask an administrator to change your role under Admin › Roles & Access." },
      { h: "Your account" },
      {
        p: "The gear icon at the bottom of the menu, next to sign out, opens **Account settings**: change the name others see, choose the **time zone** times are shown in, or change your password (you need your current one). Times (when something was logged, updated, imported or decided) follow your computer's time zone unless you pick one; dates and times from THD's exports are shown as THD sent them. If you've forgotten your password, select **Forgot password?** on the sign-in page: you get an email with a link (it works once, for 1 hour) to choose a new one. If no email arrives, ask an administrator to set a temporary password. New users join through an emailed invitation: open the link, choose your name and password, and you're signed in.",
      },
      { h: "Roles" },
      {
        terms: [
          ["Admin", "Everything, including users, roles, programs and rules, settings and backups."],
          ["Analyst", "Creates reports, imports data, reviews violations, works disputes, publishes scorecards, reads and answers feedback, logs issues, makes packing slips and uses the Summarizer."],
          ["Viewer", "The dashboard, published scorecards, PO Lookup and the Issue Log, read-only."],
          ["Warehouse", "Scorecard Feedback (reads published violations and adds comments) and the Issue Log (logs and updates issues)."],
          ["Finance", "PO Lookup (including chargeback packages), Scorecard Feedback without commenting, the Issue Log and the Summarizer, all read-only."],
          ["Logistics", "The logistics team. Its access is set by an administrator in Roles & Access."],
          ["Director", "The dashboard and scorecards, PO Lookup (including chargeback packages), Scorecard Feedback, the Issue Log and **Reports & Insights**."],
        ],
      },
      { h: "Months" },
      {
        p: "THD's fiscal year starts in February, so fiscal month **202605** is June 2026. Reports and screens show the calendar month name. Each line keeps THD's fiscal month and also the month it was received (the report it was imported into). By default reports group lines by **month received**, which matches the monthly workbooks; an administrator can switch to THD's fiscal month under Admin › Settings › Report periods.",
      },
      {
        p: "THD reports Fill Rate and On Time about two months behind everything else, so each report has two **compliance periods**: **On-Time & Fill Rate** (THD's data from two months earlier) and **All other data** (ASN, TMS, Routing Guide and the rest).",
      },
    ],
  },
  {
    id: "monthly-workflow",
    title: "The monthly workflow",
    summary: "The five stages of a compliance report, start to finish.",
    anyOf: ["reports.view"],
    blocks: [
      { p: "Every compliance report moves through five stages, shown across the top of the report. The button at the top right moves it on; the button beside it moves it back a step." },
      {
        steps: [
          "**Import data** (Draft): create the report, import each program's SPM exports, and enter line counts, Package IDs and shipment counts. Then **Start review**.",
          "**Review violations** (In Review): give every non-compliant line a decision. When none is left undecided, click **Ready for disputes**.",
          "**Disputes**: a dispute is created for every line marked Disputable. Prepare and submit each in SPM, then click **Generate scorecard**. Disputes still being prepared don't hold it back: the scorecard notes each one as **pending documentation from our teams**, with what its checklist still needs and its latest notes, and says how many are pending. Keep working them on the Disputes page, then click **Regenerate** on the scorecard (before publishing, or **Unpublish** first) to bring in the submitted disputes and decisions.",
          "**Scorecard**: check the scorecard, record THD's decisions as they arrive and **Regenerate** it, then **Publish scorecard**.",
          "**Published**: the scorecard is frozen, shared through its public link, and opens for warehouse feedback.",
        ],
      },
      { note: "Going back is always possible: **Back to import**, **Reopen review**, **Back to disputes** and **Unpublish**. Unpublishing takes the public link down until you publish again (the link stays the same)." },
    ],
  },
  {
    id: "importing",
    title: "Creating a report and importing SPM exports",
    summary: "New reports, the two import slots, purging, line counts, Package IDs and shipment counts.",
    anyOf: ["reports.create", "reports.import"],
    blocks: [
      { h: "Create the report" },
      { steps: ["Open **Compliance Reports** and click **New compliance report**.", "Pick the compliance period (the month) and the programs to include.", "Click **Create report**."] },
      { h: "Import the exports" },
      {
        p: "Each program has one import box per compliance period. **On-Time & Fill Rate** takes the Fill Rate and On Time sheets; **All other data** takes the rest. Programs without Fill Rate or On Time (US Transportation, Data Quality, Invoice Timeliness) only have the second box. Each box says which THD month to download.",
      },
      {
        steps: [
          "Download the program's export from SPM (supplierhub.homedepot.com), for the month the box shows. In SPM you can choose just Fill Rate & On Time for the first box.",
          "Click **Import SPM export** in the matching box and choose the file.",
          "Check the preview: lines, violations and offsets per sheet, plus any warnings. Nothing is saved yet.",
          "Confirm to import. Importing the same or a newer file again updates lines instead of duplicating them.",
        ],
      },
      {
        list: [
          "Sheets for the other compliance period are marked **Other period: only updates lines already imported**. They refresh lines (so THD's decisions still arrive) but never add new ones, so a violation can't count in two reports.",
          "THD's column names change from month to month. Columns are matched by name, and an administrator can add a new name under Admin › Programs & Rules › Column mappings without a code change. Unknown columns are still kept with the line.",
          "Summary-only downloads (file names with **_SUM_**) carry THD's totals but no PO lines. Each metric with offsets becomes one line without a PO, replaced when the detailed export arrives.",
        ],
      },
      { h: "Purge data" },
      {
        p: "If you imported the wrong file, **Purge data** on that box (Draft or In Review) shows what will be removed, then deletes that period's imports for the program and the lines they created, with their reviews and disputes. Lines that already existed before that import are kept.",
      },
      { h: "Lines" },
      {
        p: "Some exports list only violations, so a compliance percentage can't be worked out from the file. Enter the number of lines for that program and period in the box's **Lines** field; the box says which metrics it's used for. Where the export lists every line (Fill Rate and On Time), the export's own count is used and the box says it isn't needed. Data Quality Compliance and Invoice Timeliness have no Lines field: they are 100% unless a violation stands.",
      },
      { h: "Package ID" },
      {
        p: "Enter the **Package ID** THD gives this program's chargebacks for the period (letters and digits; it isn't in the SPM data). You can add or change it at any stage, after publishing too, since it usually arrives with THD's remittance. Finance uses it in PO Lookup to find every PO in the package.",
      },
      { h: "Shipment counts" },
      {
        p: "The **Shipment counts** card collects Small Parcel and LTL & TL shipments for each program in both compliance periods, and the date range each period covers. SPM exports don't carry the mode for RDC and DFC, so enter those from TMS/WMS; Drop Ship's On-Time & Fill Rate counts are suggested from THD's Parcel flag (**Use**). A helper fills the On-Time & Fill Rate dates from the All other data dates, two months earlier. Both periods together make the scorecard's shipment totals.",
      },
    ],
  },
  {
    id: "reviewing",
    title: "Reviewing violations",
    summary: "Decisions, team influence, root cause and notes for every non-compliant line.",
    anyOf: ["lines.triage", "reports.view"],
    blocks: [
      {
        p: "Click **Review lines** on the report. Violations are grouped by program and metric on the left; each line shows every field THD sent and the dispute reason codes that apply with the documents each needs.",
      },
      {
        p: "When a POM export has the PO, a **POM (Supplier Hub)** card shows the violation's SKU line as THD has it (status, ordered, adjusted, shipped and received quantities) with the PO's other lines, and what it means: a SKU POM shows **Cancelled** may be a supplier cancellation (counts against Fill Rate) or THD's (dispute it as PO/SKU Cancelled with THD's communication); a line shipped complete is evidence for **Order Shipped Complete**. " + "Above the decision, **Research** puts everything about the PO in one place. Its header shows the PO's logistics status, its flags and how many issues it has, with links to the **PO record**, its **Logistics page** and **Log an issue** (each opens in a new tab). The tabs stay as you picked them while you move from line to line:",
      },
      {
        terms: [
          ["Logistics", "What the WMS and TMS show: status, ship-from, destination, when the WMS shipped it, cartons and units, the TMS ID on the cartons, PROs, every flag explained, UPS tracking, the WMS shipped lines (open the list), the emails sent from Logistics about it and the Logistics notes on the PO and its shipments. Needs Logistics access."],
          ["Shipments", "The TMS shipments the PO is on: status, carrier (click the SCAC for its tracking page), pickup and delivery, route, the POs on the truck (this one in bold) and the shipment's flags."],
          ["Issues", "The Issue Log issues for this PO: status, category, severity, team, estimated maximum fine, HD Support tickets, what happened and the resolution. Needs Issue Log access."],
          ["Other violations", "The PO's violations in other months, with their offsets and decisions."],
        ],
      },
      {
        p: "Logistics holds the latest use of a PO number (the WMS report covers about 60 days). When THD reused the number and the violation is about an earlier use, Research says so instead of showing the later order's data.",
      },
      {
        steps: [
          "Choose a **Decision**.",
          "Set the **Team influence** (Warehouse Site 0 or Site 3, Customer Service, EDI, Ecomm, Carrier, THD and so on).",
          "Add the **Root cause**, **Notes** and any extra research fields.",
          "For a Disputable line, pick the **Dispute reason code**.",
          "Click **Save & next** (or **Save**). Nothing is saved until you do: while a line has unsaved changes, a warning shows beside the buttons, and switching lines or leaving the page asks first. Changes to a review reach the scorecard when it is regenerated.",
        ],
      },
      {
        terms: [
          ["Accepted", "A real violation you won't dispute."],
          ["Disputable", "THD is wrong and you can prove it: a dispute is created when the report moves to Disputes."],
          ["Not disputable", "Possibly wrong, but no dispute is possible."],
          ["Cancelled / Resolved", "Not a real violation (for example a Drop Ship order the customer cancelled that THD still flags). It counts as compliant on the scorecard and is left out of its violations; the pre-dispute offset still shows what THD charged."],
          ["Needs research", "Not decided yet. The report can't move to Disputes while any line is undecided or needs research."],
        ],
      },
    ],
  },
  {
    id: "disputes",
    title: "Disputes",
    summary: "Preparing, submitting and recording THD's decision for each dispute.",
    anyOf: ["disputes.manage", "reports.view"],
    blocks: [
      {
        p: "Moving a report to Disputes creates one dispute for every Disputable line. Open them from the report's **Disputes** step or from the **Disputes** page, which lists every dispute across reports by deadline.",
      },
      {
        steps: [
          "**To prepare**: confirm the reason code, work through the document checklist built from THD's dispute matrix, and attach files (up to 10 MB each) or, for documents kept in OneDrive or SharePoint, **+ Link Resource** (Link Text and URL; the link opens in a new tab). When the reason code's documents include a packing list, **Create Packslip** opens the Packing Slip Generator in a new tab, filled in for the dispute's PO; download the slip and attach it. When a POM export has the PO, the dispute shows the same **POM (Supplier Hub)** card, **Add POM quantities to the supplier comment** adds THD's own shipped numbers to the SPM comment, and for **Order Shipped Complete** the checklist shows whether POM has it shipped complete; the dispute report PDF lists POM's figures too. The review's decision, team, root cause, notes and research are shown under **From the violation review**.",
          "**Submit in SPM**: copy the ready-made comment into SPM before the **SPM dispute window** closes (THD's rule by default: opens the 2nd Wednesday, closes the 2nd Tuesday of the following month; editable), then mark it submitted.",
          "**Decided**: record THD's decision (approved, partially approved or denied), the review code and the amount recovered.",
        ],
      },
      {
        list: [
          "Every dispute keeps a timeline of notes and status changes.",
          "When a later SPM export carries an Approve/Deny value for a disputed line, the dispute is flagged; the decision is still recorded by a person.",
          "If you change a review after disputes were created, **Sync from review** adds or withdraws disputes to match.",
        ],
      },
      { h: "Export or email disputes" },
      {
        list: [
          "Tick disputes in the list on the left (the box at the top ticks them all). **PDF** downloads a dispute report of them: a summary, then each dispute with the line, the reason code, its required documents, the checklist, the SPM comment, the review and THD's decision.",
          "**Send Email** (needs Disputes manage) emails a team about them, with that report attached, the same way as Logistics: pick the **Team** (addresses under Admin › Teams; the one you picked last is chosen for you), add others in **Also to** and **Also cc** (or pick **No team** for a one-off email), tick what's needed (supporting documents, proof of delivery, bill of lading, confirm what shipped, explain what happened, share THD's decision, other; documents are ticked for disputes still being prepared, the decision for decided ones), and edit the drafted subject and message, which list every dispute and the dispute window's last day.",
          "Replies go to you and a copy is kept in the mailbox's Sent Items. Each dispute's timeline gets a note, and its **Emails** list links to the full email (sender, team, To, Cc, requests, the message and the report as attached). Emails that couldn't be sent are listed too, marked **Not sent**. Everyone who can see the report can read them.",
        ],
      },
    ],
  },
  {
    id: "scorecards",
    title: "Scorecards and how results are calculated",
    summary: "Generating, publishing and sharing the scorecard, and the maths behind it.",
    anyOf: ["reports.view", "view.dashboard"],
    blocks: [
      {
        p: "A scorecard is a frozen snapshot: once generated, its figures don't move when data changes, until you **Regenerate** it (Scorecard stage only). It shows each program's metrics against goal before and after disputes, offsets, recovered, pending and denied amounts, the violations, offsets by team influence and a 12-month trend. Download it as **PDF** or **Excel**.",
      },
      { h: "Sharing" },
      {
        p: "Each published scorecard has a **Public link** (Copy button on the scorecard page) that opens without signing in, with PDF and Excel downloads. Warehouse feedback appears under each violation, on the internal and public pages and in the downloads, as soon as it's added.",
      },
      { h: "How results are calculated" },
      {
        list: [
          "**Compliance %** = compliant lines ÷ all lines. Cancelled / Resolved lines and approved disputes count as compliant after disputes.",
          "**Fill Rate** (RDC, DFC) is measured in units: units received ÷ units ordered.",
          "**US Drop Ship Fill Rate** follows THD's definition: (lines shipped + cancellations that aren't violations) ÷ lines closed. THD's Fill Rate sheet lists only the cancellations; the shipped lines come from the On Time sheet.",
          "Where the export lists only violations, the **Lines** you entered are used: (lines − violations) ÷ lines, marked “from lines entered”.",
          "**Data Quality Compliance** and **Invoice Timeliness** are pass/fail: 100% unless a violation stands.",
          "When there's no percentage at all, the result is **Below goal** if a violation (or, for percentage-based offsets, an offset) still stands, otherwise no result is shown.",
          "**Offsets**: flat offsets are a fixed amount per violation; Fill Rate and On Time offsets are a percentage of value. A percentage-based offset falls away after disputes when THD's own rate was below goal and your disputes or resolutions lift it to goal. If THD charged one while its own rate already met goal, it stays owed until you dispute it.",
        ],
      },
      { note: "Changed something after publishing, such as a THD dispute decision? **Refresh scorecards** on Compliance Reports rebuilds every published scorecard and replaces only the ones that changed, showing what moved (violations, offsets, recovered, post-dispute, awaiting THD). They stay published throughout; the publish date and public link are kept and the version goes up. To change one month by hand you can still Unpublish, regenerate and publish again." },
    ],
  },
  {
    id: "feedback",
    title: "Scorecard Feedback",
    summary: "The warehouse team's comments on each violation.",
    anyOf: ["feedback.view"],
    blocks: [
      {
        p: "**Scorecard Feedback** lists each published scorecard with how many violations already have feedback. Open one to see every violation with its site, offset, team, dispute status, and the compliance team's root cause and notes.",
      },
      {
        list: [
          "Filter by program, team, or only violations still without feedback.",
          "Type in the box under a violation and click **Add feedback** (roles that can give feedback). You can delete your own comments.",
          "Click a PO number to open its PO record (roles with PO Lookup).",
          "New feedback shows on the scorecard straight away, with no regenerating.",
        ],
      },
      { note: "Scorecards published before this module existed need regenerating once before their violations take feedback." },
    ],
  },
  {
    id: "summarizer",
    title: "Summarizer",
    summary: "One summary of several published reports, or an Issues report for a date range, as a PDF.",
    anyOf: ["summarizer.use"],
    blocks: [
      {
        steps: [
          "Open **Summarizer** and tick the published reports to include (newest month first).",
          "Click **Build summary**.",
          "Review the summary, then click **Export PDF**.",
        ],
      },
      {
        p: "The summary shows totals (violations, offsets, recovered, post-dispute offsets and the amount **awaiting THD decision**), each report with links to its scorecard, the violations grouped by compliance type with PO #, offset and team responsible, and totals by team. “Awaiting THD decision” is the amount on disputes submitted in SPM and not yet decided, using each dispute's current status. The address keeps your selection, so you can bookmark or share a summary.",
      },
      { h: "Issues report" },
      {
        steps: [
          "Under **Issues report**, pick the **From** and **To** dates, or a quick range (**Last 7 days**, **Last 30 days**, **This month**, **Last month**, **Year to date**).",
          "Click **Build issues report**, review it, then click **Export PDF**.",
        ],
      },
      {
        p: "The report covers every issue dated in the range: totals (issues logged and still open, issues resolved in the period, POs and how many are in the compliance data, violations and THD's offsets on those POs, estimated maximum fines), **expected vs. assessed** fines, counts by category, team, severity and status, a table of the issues, and each issue in full with the violations on its POs and the updates made during the period. **Earlier issues with activity in the period** lists issues dated before the range that were logged, updated or resolved during it. Roles need the Issue Log as well as the Summarizer to see it.",
      },
    ],
  },
  {
    id: "po-lookup",
    title: "PO Lookup, PO records and chargeback packages",
    summary: "Finding any PO, reading its full record, and matching THD's chargeback packages.",
    anyOf: ["view.polookup"],
    blocks: [
      {
        p: "Search by PO number (the start of a number is enough), SKU, tracking #, PRO #, BOL #, TMS shipment ID or ASN doc trace ID. Results are grouped by PO with every line, compliant or not.",
      },
      { h: "PO records" },
      {
        p: "Click a PO to open its **PO record**: PO details, shipment references, items, every compliance line with all its fields and THD's original columns, its review, dispute and warehouse feedback, the reports it appears in, and an activity timeline. THD reuses PO numbers, so a record is one use of a number (the number plus its PO create date); a search showing **Reused PO number** has one card per use.",
      },
      { h: "Chargeback packages" },
      {
        steps: [
          "Find the Package ID in the invoice column of THD's remittance.",
          "Type it into PO Lookup (the start is enough; capitals don't matter).",
          "Click the package under **Chargeback packages**.",
          "The package page lists every PO and chargeback in it, with offset, decision, team, dispute, amount recovered and net chargeback, and totals.",
          "Click **Export to Excel** for a spreadsheet with one row per chargeback line.",
        ],
      },
      { note: "A package only appears once someone has entered its Package ID on the compliance report." },
    ],
  },
  {
    id: "issue-log",
    title: "Issue Log",
    summary: "Recording problems with POs as they happen, and seeing them next to the compliance data.",
    anyOf: ["issues.view"],
    blocks: [
      {
        p: "Log an issue as soon as something goes wrong with one or more POs: a missed pickup, a short shipment, an ASN that didn't send, an order THD cancelled. THD's compliance data for that PO usually arrives weeks later; the issue is then already on record and links to it automatically.",
      },
      { h: "Log an issue" },
      {
        steps: [
          "Open **Issue Log** and click **Log an issue** (or **Log an issue for this PO** on a PO record). To log one issue for several POs at once, tick them on **Logistics › POs** and click **+ Log an Issue**: the form opens with those POs filled in.",
          "Give it a **Title**, the **Date of the issue**, a **Category** and a **Severity**. Add any **HD Support tickets** you opened: type a number and press Enter or **Add**, or paste several at once (separated by commas, spaces or new lines). Remove one with its **×**.",
          "Add the **POs**: one per row, or paste a list (one per line, or separated by commas or spaces) and click **Add these POs**. Add a PO's create date only when THD has used that PO number more than once.",
          "Optionally give an **estimated maximum fine** (whole dollars): per PO in the **Est. fine** box beside each PO (**Same estimated fine for every PO** › **Apply to all** fills them all, for example $100 each for invalid TMS Shipment IDs), or as one figure for the whole issue. When any PO has an estimate, the issue's estimated maximum fine is their total.",
          "Describe **What happened**, the **Actions taken**, the **Consequences** and the **People involved**, plus any **References** (BOL, PRO, customer order, tracking #).",
          "Click **Log issue**.",
        ],
      },
      { h: "Keep it up to date" },
      {
        list: [
          "**Add update** records each new development on the issue's timeline, with your name and the time.",
          "**Attach a file** for emails, photos, BOLs or spreadsheets (PDF, images, Excel/CSV, Word, Outlook .msg/.eml or text, up to 10 MB).",
          "**Edit** changes any field. Set the status to **In progress** while it is being worked, then **Resolved** with a **Resolution**, or **Closed**.",
          "**Delete** is only for mistakes: the person who logged it or an administrator can delete an issue. To keep the record, close it instead.",
        ],
      },
      { h: "Issues and compliance data" },
      {
        p: "Each PO on an issue is matched to its PO record when THD's exports for it are imported: by the PO create date when you gave one, otherwise the use of that PO number created on or before the issue date. The issue page then shows that PO's compliance lines (result, offset, decision, team and dispute). THD lists one line per SKU (or order line), so a PO can have several lines in the same month and metric; the **Item** column shows each line's SKU, THD SKU, description and quantities. The other way round, the PO record shows its issues, and the violation review shows them in **Research › Issues** beside the line, so analysts can use them when deciding and disputing.",
      },
      { h: "PDF and sharing" },
      {
        list: [
          "**PDF** (top right of an issue) downloads the issue as a formatted PDF: details, what happened, its POs and compliance data, the updates and the list of files.",
          "**Share** (for people who can log issues) turns on a public, read-only link to the issue, for someone without an account such as THD support or a carrier. They see the issue page without signing in and can download its PDF; attached files stay in the platform. **Copy** the link to send it, **New link** replaces it (the old one stops working) and **Turn off** removes it. A shared issue's button reads **Shared**.",
        ],
      },
      { h: "Find and export" },
      {
        p: "Search by PO number, an HD Support ticket number (exact), issue number (ISS-0001) or any word, and filter by status, category and date. **Export to Excel** downloads the filtered issues, with a second sheet of their POs and what the compliance data holds for each. Beside an issue's files, **+ Link Resource** adds a link to a document kept in OneDrive or SharePoint (Link Text and URL); it opens in a new tab and, like the files, isn't shown on the public page.",
      },
      { h: "Canceled orders" },
      {
        p: "TMS doesn't always remove a canceled PO, which leaves its shipment open in Logistics. Log an issue in the **Order cancellation** category with the PO and set it to **Resolved**: Logistics and the PO record then show the PO as **Canceled**, with a note pointing to the issue. Use **Line cancellation** when only some lines of a PO were canceled: the PO stays open in Logistics.",
      },
    ],
  },
  {
    id: "insights",
    title: "Reports & Insights",
    summary: "Program, time, team, issue, dispute and location insights over any time frame, with an Excel export.",
    anyOf: ["insights.view"],
    blocks: [
      {
        p: "**Reports & Insights** looks across all the compliance data, not one report. Choose a **Time frame** (ending with the latest month that has compliance data or a logged issue: the last 3, 6 or 12 months, fiscal year to date, the previous fiscal year, all time, or **Custom** months) and optionally one **Program**; every tab and the **Export to Excel** use them. Months follow the report period setting (month received or THD fiscal month). The address keeps your choices, so you can bookmark a view.",
      },
      {
        p: "Throughout, a **violation** is a non-compliant line not reviewed as Cancelled / Resolved (as on scorecards), **offsets** are THD's charges on violations, **recovered** is what approved or partly approved disputes won back, and **net** is offsets less recovered. Work in progress is included: lines not yet reviewed have no team or root cause, and show as **Not set**.",
      },
      {
        list: [
          "**Overview**: the headline figures with the change from the previous period of the same length, written highlights (the costliest compliance type, the biggest increase, the team with the most offsets, dispute results, unreviewed violations, overdue issues), month by month (newest first), and the top compliance types and teams.",
          "How comparisons work: **vs Dec 2024 – Nov 2025** under a figure means this time frame's figure against that earlier period's. THD's data runs behind the issues you log, so a time frame can end with months THD hasn't reported yet (marked **No THD data yet**); comparisons cover only the months THD has reported, against the same months of the earlier period, so missing months don't look like a drop.",
          "**Programs**: each program and each compliance type with offsets, recovered, net, disputes and the change from the previous period, and **Performance against goal**: each metric's post-dispute % from every published scorecard in the time frame, green when it met THD's goal and red when it missed, with how many months met it.",
          "**Time**: this time frame against the previous period and the same months last year, month by month (newest first) with the change from the month before, and fiscal quarters (newest first; Q1 = Feb–Apr).",
          "**Teams**: violations and offsets by the team responsible, with the share and how many got warehouse feedback; team by month and team by program grids; and the most common root causes.",
          "**Issues**: **Expected vs. assessed fines** (the estimated maximum fines on issues against THD's offsets on their POs so far, issue by issue, with how many of each issue's POs THD's data covers yet), the Issue Log by category, team, severity and status, issues per month, open issues by age, average days to resolve, the issues whose POs carry the most offsets, and open issues past their follow-up date. **Export PDF** (top right of the tab) asks what the report covers: **All programs combined**, or **Individual programs** (tick one or more, each with its number of issues in the time frame; **No program** covers issues logged without one). Its first page carries a **disclaimer**: the expected fines are our pre-compliance review estimates, and the real financial impact is known once The Home Depot supplies its compliance data for the period. Several programs give a page comparing them, then a section each. Each section has the totals, charts of issues per month and open issues by age, the breakdowns with totals, expected vs. assessed fines, the costliest issues, those past their follow-up date and every issue logged in the time frame (issue numbers link to the Issue Log). The file is named for the programs and time frame, e.g. Issues_Report_US_DFC_Mar_2026_Nov_2026.pdf.",
          "**Disputes**: the share of violations disputed, the win rate, the amount recovered and awaiting THD, the average days to a decision, Disputable violations never disputed, the dispute pipeline by status, and the win rate by compliance type and by reason code.",
          "**Locations & carriers**: offsets by THD location and by carrier, the SKUs with the most violations, and POs with more than one violation.",
        ],
      },
      {
        p: "**Export to Excel** writes every view for the chosen time frame and program to one workbook, a sheet each. The **Director** role has Reports & Insights alongside the dashboard, scorecards, PO Lookup, Scorecard Feedback and the Issue Log; administrators can give it to other roles under Roles & Access (**View Reports & Insights**).",
      },
      {
        p: "**Cancellations** shows the financial impact of cancelled orders, one row per cancelled PO and SKU, from POM (Supplier Hub: cancelled SKU lines and POs, with the units and their value at POM's unit cost), THD's Fill Rate charges for what wasn't shipped (offsets, disputes and what they recovered, with the review's team and root cause) and the Issue Log's **Order cancellation** and **Line cancellation** issues (status and estimated fines). Tiles give the cancellations, units, order value lost, THD offsets, recovered and estimated fines; two charts show the order value cancelled and THD's offsets by month (hover a column for its figure); tables break them down by month, program, team responsible, SKU, destination, root cause, and source and scope; the list shows every row, and a PO number opens its PO record in Logistics (with **Logistics** access; a PO only POM has opens a page with POM's lines, the Issue Log and THD's data), else PO Lookup. Filter by the time frame and program above (a row's program is THD's program for the charge, else the program its PO's POM vendor # is on under Admin › Programs & Rules, else the issue's; rows with none are left out when a program is chosen, and **By program** shows them as No program), and by search, SKU, source, whole PO or SKU line, dispute (not disputed, awaiting a decision, won, denied), team, destination, and POM's vendor number and PO reason code (THD's order streams, also broken down in their own table). When the time frame or a filter leaves cancellations out, a notice above the tiles says how many and how much order value they hide, with **Show all cancellations**. A row counts in its PO's create month from POM. **PDF report** downloads a formatted report of the filtered cancellations: the totals, the two monthly charts, the top SKUs as a bar chart, the breakdowns with totals and the 300 largest cancellations. **Excel** downloads a styled workbook: a **Dashboard** sheet (totals, by month, top SKUs, vendor and reason code, with in-cell bars), every row on **Cancellations** (filters, frozen headers, totals) and a sheet per breakdown. When filters hide cancellations, both say so with the totals for all cancellations recorded. A recent time frame also shows cancellations newer than THD's latest data (POM and the Issue Log run ahead of it).",
      },
    ],
  },
  {
    id: "logistics",
    title: "Logistics",
    summary: "Every PO and shipment from the WMS and TMS, tied together, with delivery problems flagged.",
    anyOf: ["logistics.view"],
    blocks: [
      {
        p: "**Logistics** joins three sources: the WMS **shipped lines** report (one line per carton and product, the last 60 days; **SEEDS** orders, with a PO number containing SEEDS such as SEEDS-12182026-01, are left out completely; the report's **man_number** column gives UPS cartons their TMS shipment ID, so UPS POs are tied to their TMS shipment and their ID is checked like any other), and two exports from the TMS (Logistics Gateway): **Shipments** and **Purchase Orders**. Each PO then shows what the warehouse shipped, which TMS shipment and carrier it went on, the pickup and delivery dates, UPS tracking for parcel shipments, and anything that doesn't add up.",
      },
      { h: "Importing" },
      {
        steps: [
          "Open **Logistics › Imports**.",
          "Drop the three files on the box (or **Choose files**). They can go in any order, together or separately: each is recognised by its columns.",
          "Or press **Sync WMS lines** at the top of Logistics: it retrieves the WMS report straight from its link and imports it (the link is set under Admin › Settings › WMS report link).",
        ],
      },
      { note: "Importing again updates what changed and adds what's new; nothing older is removed, so the history outlives the WMS report's 60 days." },
      { note: "THD books shipments that pick up from several suppliers, so a TMS shipment can list other suppliers' POs. A PO on a shipment counts as ours only when the rest of our data has it: the TMS Purchase Orders export, the WMS lines, THD's compliance data or the Issue Log. The others show on the shipment as **other suppliers'** and are left out of the PO list and flags." },
      { h: "Flags" },
      {
        terms: [
          ["Invalid TMS ID", "The WMS has a TMS shipment ID that isn't nine digits (for example 23307363). THD fines invalid TMS IDs ($100)."],
          ["TMS ID mismatch", "The WMS cartons carry a different TMS shipment ID from the shipment TMS has the PO on, so labels and ASNs carry the wrong ID. The shipment's page still lists those cartons (matched by PO), with the WMS's ID highlighted."],
          ["No TMS shipment", "The WMS shipped the PO, but no TMS shipment lists it and the cartons have no TMS ID."],
          ["TMS ID not in TMS file", "The cartons' TMS ID isn't in the Shipments export (import a newer one, or check the ID)."],
          ["Canceled PO shipped", "TMS shows the PO canceled, but it shipped or is on a shipment."],
          ["Canceled (Issue Log) (info)", "A **Resolved** Issue Log issue in the **Order cancellation** category lists the PO, so it shows as **Canceled** here and on its PO record, even when TMS still has it open (TMS doesn't always remove canceled POs, leaving their shipments open). Its pickup-passed, delivery-overdue and no-carrier flags are dropped. Its shipment notes the cancellation, and once every one of our POs on it is canceled this way, the shipment shows as **Canceled** too (with TMS's status beside it) and drops out of the open and overdue counts. For a reused PO number, the issue's PO create date picks the use (without one, the issue must be dated on or after the PO's creation). Reopen the issue or change its category and the PO goes back to its TMS status. **Line cancellation** issues don't change a PO's status, since the rest of the PO still ships."],
          ["Wrong destination", "The WMS shipped to a different city or state than the PO's destination DC."],
          ["ASN missing", "The WMS shipped the PO, but it isn't marked ASN received (medium). Check POM in Supplier Hub that THD shows it shipped, set it to Shipped in the ASN/Shipped Confirmation file and import it; the flag then clears. On shipments: any of our POs on it. Not on canceled POs."],
          ["Ship-to Store/DC differs", "The Store/DC # the WMS shipped to (its ship-to) isn't the one TMS has the PO going to. Not checked for crossdock shipments, whose TMS destination is the crossdock."],
          ["Ship-to city misspelled", "The WMS ship-to city is a near spelling of the DC's city: a typo in the WMS ship-to address."],
          ["Pickup date passed", "The pickup date has passed, TMS still shows Accepted, Tendered or Available, and the WMS hasn't shipped it: the pickup really may have been missed."],
          ["TMS status not updated", "The WMS shipped the shipment, but TMS still shows Accepted (or Tendered, Available…) past its pickup date: THD is often slow to move a shipment to In Transit. Informational; it rises to medium once the delivery date has passed too (ask THD or the carrier to update TMS). It doesn't count as late on the Overview or in the late filter."],
          ["Delivery overdue", "The delivery date has passed and TMS doesn't show it delivered."],
          ["Shipped after pickup date", "The WMS shipped it after the TMS pickup date."],
          ["On several shipments (info)", "The PO is on more than one TMS shipment (often a split shipment); for information."],
          ["No carrier", "The TMS shipment has no carrier (SCAC) assigned."],
          ["UPS exception / UPS past expected date", "From UPS tracking: an exception, or not delivered by the expected date."],
          ["Crossdock (IFC) (info)", "The shipment goes to a THD crossdock (its Dest. Facility starts with **XD**), where THD consolidates the POs with other shipments. TMS ID problems are flagged there like anywhere else."],
          ["Check destination in PlanEx", "On a crossdock shipment, the shipping address received over EDI may not be accurate: check the destination in **Vendor PlanEx**. High priority until the shipment is delivered, then Info."],
          ["Different ship-from (info)", "TMS has the PO shipping from one of your facilities, but the shipment left another."],
          ["PO not in TMS file (info)", "The WMS shipped a PO that isn't in the Purchase Orders export, usually because it's older than the export."],
        ],
      },
      { h: "Tracking" },
      {
        list: [
          "Click a **SCAC** to open the carrier's tracking page in a new tab. Where the carrier's link takes a PRO, shipment or PO number, it's filled in. A SCAC with no tracking page set shows as plain text; add its page under **Logistics › Carriers** (a shipment page offers **Add a tracking page** for its carrier).",
          "A shipment TMS books with **RG** whose POs the WMS shipped with UPS numbers (1Z…) is UPS: it shows as **UPSN** (hover it to see that TMS had RG) and links to UPS tracking. UPS numbers (1Z…) link to ups.com. When UPS tracking is set up (an administrator adds the UPS credentials under Admin › Settings › UPS tracking), the **UPS parcels** tab shows UPS's latest status, last activity and delivery date; **Refresh UPS tracking** asks UPS again. When an administrator sets a **Refresh schedule** (Admin › Settings › UPS tracking), the server also refreshes it by itself (every 15 minutes to once a day): every UPS number not delivered yet is asked about again, and the tab's description says how often it refreshes and when it last ran.",
        ],
      },
      { h: "Export a report, send an email or log an issue" },
      {
        list: [
          "On the **POs** or **Shipments** tab, tick the POs or shipments you want (the box above the list ticks every one shown). The bar above the list shows how many are selected.",
          "**Export report (PDF)** downloads a report of them: a summary table, then each one with its shipments, tracking and flags explained. **Export report (Excel)** downloads the same POs (for shipments, the POs on them) with their shipments and WMS lines.",
          "**Send Email** (needs Logistics manage) opens an email about them. Pick the **Team** to send it to (the teams an administrator has given addresses under Admin › Teams; the one you picked last is chosen for you), and add other addresses in **To** and **Cc**, or pick **No team** and type the addresses for a one-off email. Tick what needs doing (the types matching the flags on what you selected are ticked for you): correct the TMS shipment ID, send or resend the ASN, correct the ship-to address, confirm the destination in Vendor PlanEx, cancel or close the PO, check the shipment status in TMS, or other. The subject and message are drafted from your choices and list every PO; edit them as you like (**Start the message again from the issue types** redrafts them). The PDF report is attached.",
          "**+ Log an Issue** (on the **POs** tab, needs Issue Log manage) opens a new Issue Log issue with every PO you ticked already listed, each with its create date when THD's data has it. Fill in the rest of the form (title, category, severity, what happened, estimated fines) and save it.",
          "**Send email** sends it from the platform's mailbox to the team's addresses and any you typed (listed under the attachment), with replies going to you and a copy kept in Sent Items. A note is added to each PO or shipment saying who it was sent to.",
        ],
      },
      { h: "Email log" },
      {
        list: [
          "The **Emails** tab lists every email sent with **Send Email**, whoever sent it, newest first: when, from whom, to whom (the team or the addresses), the subject and requests, the POs or shipments it was about, and whether it was **Sent** or **Not sent** (an email that failed is kept, with the reason). Search by PO, shipment, subject, recipient, team or sender, and filter by status.",
          "Open an email to read it in full: sender (replies went to them), team, To, Cc, subject, requests, the message, and the report PDF exactly as it was attached (download it). **About** links to the POs or shipments selected and the shipments or POs they're tied to.",
          "Each PO's and shipment's page has an **Emails** card listing the emails about it (an email about a PO also shows on its shipments' pages, and the other way round), and the violation review's **Research › Logistics** lists them too.",
        ],
      },
      { h: "Notes, issues and scorecards" },
      {
        list: [
          "Each PO and shipment has **Notes**: what happened, who you spoke to, what's next.",
          "A PO's page lists the **Issue Log** issues for it, with **Log an issue** to start one with the PO filled in, and THD's compliance data (violations and offsets) with a link to the PO record.",
          "An issue's page, and a PO record opened from PO Lookup, show the **Logistics** of their POs (including the **ASN (POM)** status: ASN received with its date, or ASN missing once the WMS has shipped a PO not yet confirmed), and the violations on in-app scorecards show the PO's logistics status, carrier link, flags and issues. Published scorecards themselves don't change; this is shown alongside them.",
        ],
      },
      {
        p: "The **POs** tab lists the newest PO first (THD numbers POs in the order it creates them; a PO's create date shows under its number when THD's compliance data has it). It searches by PO, shipment, tracking or PRO number, order or DC, and filters by status, flag, carrier, **Warehouse** and **Date** (last 7 days, last 2 weeks, last 30 or 90 days, last 12 months, all time, or **Custom** from and to dates; a PO's date is when the WMS shipped it, else its TMS pickup, else its create date). **Channel** filters by the channel the PO belongs to, from the WMS report's CUST_NUM (THD is the Rapid Distribution Center (RDC), THD.COM-DFDC the Direct Fulfillment Center (DFC); an administrator manages the list under Admin › Settings › Channels); it shows under the destination. **Sort** lists them newest PO first, by warehouse, latest shipped first, or by destination Store/DC #, city or state. The warehouse is where the WMS shipped the PO from, read from the start of the WMS report's OrderNumber (3- is Ohio Warehouse (Site 3), 0- is LV Warehouse (Site 0); an administrator manages the list under Admin › Settings › Warehouses); it shows under the WMS ship date, on PO and shipment pages and in the Excel export, and **No WMS cartons yet** finds POs the warehouse hasn't shipped. The **Shipments** tab filters by warehouse and channel and sorts by warehouse or destination too, and the **UPS parcels** tab searches by tracking number, PO or destination and filters by UPS status (in transit, label created, past expected date, UPS exception, delivered, not checked yet, tracking error), channel, warehouse and WMS ship date, sorting by ship date, expected delivery, UPS status or destination, and the Overview has **By warehouse** (POs, high flags, shipped not delivered and TMS shipments for each). On the **Overview**, **What's flagged** has the same warehouse filter and date range, and clicking a flag lists those POs with the range kept; **Export to Excel** downloads the POs shown with their shipments and WMS lines.",
      },
      {
        p: "**ASN/Shipped Confirmation.** On the **POs** tab, **ASN confirmation export** downloads the POs shown (use the filters, for example **ASN: ASN not confirmed** with a date range) as a spreadsheet: **PO Number**, **ASN/Ship Status** (a dropdown, **Unshipped** by default or the status already recorded) and columns to help find each PO (WMS ship date, TMS shipment, carrier, ship-to, warehouse). Check each PO in **POM** in Home Depot's Supplier Hub, set **Shipped** for the ones THD shows as shipped, and drop the file on **Imports**. Until then, every PO the WMS has shipped carries the medium flag **ASN missing** (and so does its shipment). Shipped POs are then marked **ASN received** (a green badge, and the info flag ASN received (POM)), and a shipment is marked when all our POs on it are; setting a PO back to Unshipped clears it. The **ASN** filter on the POs and Shipments tabs finds POs and shipments confirmed or not yet confirmed, and the Excel export has an ASN/Ship Status column. Importing needs Logistics manage access.",
      },
      {
        p: "The **Shipments** tab searches by shipment, PO, PRO or UPS number, SCAC, Store/DC or city, and filters by status, flagged (high, medium or info), flag, ASN, carrier, late or not picked up, warehouse, channel and pickup date (the same ranges as the POs tab).",
      },
      {
        p: "**POM purchase orders.** Export the PO search from **POM** (Purchase Order Management) in Home Depot's Supplier Hub and drop the file, as-is, on **Imports**. Each PO in the file replaces what was stored for it. POM's **Shipped** status means THD has the ASN, so those POs are marked **ASN received** without the ASN/Shipped Confirmation file; **Cancelled** POs show as Canceled; POs POM has open or shipped that nothing else has yet appear on the POs tab. **Closed** POs (THD closed them; already cleaned up by hand) are neutral in Logistics: they don't mark the ASN received, raise no POM flags, and aren't listed on their own; they still count in Reports & Insights › Cancellations, as evidence on violations and disputes, and for filling compliance SKUs. Export a long history (for example from January) to measure cancellations; each import replaces the POs it contains. The PO page gets a **POM (Supplier Hub)** section (status, create date, DC due date, destination and crossdock, buyer, and each SKU line with THD's SKU, our SKU, status, ordered, shipped and received quantities and unit cost, beside what the WMS shipped), the Excel exports get a POM status column, and packing slips take THD's SKUs and descriptions from it (and, before the WMS ships, its open SKU lines). POM's ESD is never used: it runs a day off the real date. The ESD is the **TMS pickup date** (the earliest pickup of the PO's TMS shipments that aren't canceled), which already raises **Pickup date passed** (or **TMS status not updated** when the WMS has shipped it) and **Shipped after pickup date**. New flags compare POM with the rest of the data: **SKU cancelled (POM)** (medium, a Fill Rate risk), **Cancelled SKU shipped** (high), **Quantity differs from POM** (medium: shipped quantities that don't match, more than ordered, or a product not on the PO) and **Destination differs from POM** (high: the WMS ship-to or TMS destination isn't POM's destination or final receiving location). On the **Overview**, **Due to ship this week** and **Past ESD** count POs the WMS hasn't shipped (and that aren't canceled, nor shipped, cancelled or closed in POM) by their ESD, the TMS pickup date; click either for the list (the POs tab's **ESD (TMS pickup)** filter). The POs and ASN/Shipped Confirmation exports have an **ESD (TMS pickup)** column. Importing a POM export also fills compliance lines on its POs that are missing THD's SKU, our SKU or a description (THD's original columns are kept).",
      },
    ],
  },
  {
    id: "packing-slips",
    title: "Packing Slip Generator",
    summary: "A packing slip for a PO, filled in from the WMS, TMS and THD's data, as a PDF or Excel file.",
    anyOf: ["packingslips.use"],
    blocks: [
      {
        p: "**Packing Slips** in the sidebar (or **Packing slip** on a Logistics PO page, or **Create Packslip** on a dispute whose reason code needs a packing list) makes a packing slip for a PO. Enter the PO number and click **Fill from data**: the platform fills in what it knows, and the badges beside the button say where it came from.",
      },
      {
        list: [
          "**Ship Date**, **Cartons** and the **items** (one row per product, units added up) come from the WMS shipped lines. A PO the warehouse hasn't shipped yet takes its items and ordered quantities from THD's compliance data instead.",
          "**Home Depot SKU #** and **Description** come from THD's compliance data for each of our SKUs, when THD's data has the product.",
          "**Shipment ID** and **Carrier** come from the PO's TMS shipment (else the TMS ID in the WMS data; UPS parcel POs show UPSN). **PO Date** is THD's PO create date.",
          "**Ship From** is the warehouse that shipped the PO, with the ship-from name and address set under Admin › Settings › Warehouses; pick another warehouse, or **Other**, and type it.",
          "**Ship To** comes from the WMS ship-to: the Store/DC # the warehouse shipped to, its name and full street address. A PO the WMS hasn't shipped takes the Store/DC # from TMS or THD's data with its saved address, or the address the WMS last shipped to there. Type an address and it is saved for that Store/DC # when you download.",
        ],
      },
      {
        p: "Everything can be edited before downloading: add or remove item rows, change units, and edit the notes. **Download PDF** gives a Letter page to print and sign (Received By, Date Received); **Export to Excel** gives the same slip as a spreadsheet. **Clear** starts a blank slip, which you can fill in by hand for a PO the platform doesn't know.",
      },
    ],
  },
  {
    id: "dashboards",
    title: "Dashboards",
    summary: "The internal dashboard, the rolling 12-month chart and the public dashboard.",
    anyOf: ["view.dashboard"],
    blocks: [
      {
        list: [
          "**12-month offsets by program**, and the latest month's violations.",
          "**Rolling 12-month total**: the 12-month offset total for every month since the data begins, with a column chart of how much it rose (red) or fell (blue) from the month before. The first year, with less than 12 months behind it, is shaded. Hover or use the arrow keys for each month's figures, or click **Show table**.",
          "**Recent reports**: published reports, the most recent month first.",
          "The **latest scorecard**.",
        ],
      },
      {
        p: "An administrator can turn on a **public dashboard** (Admin › Settings › Public dashboard): a link anyone on the network can open without signing in, with the same figures and every published scorecard. Work in progress isn't shown. **New link** replaces the address; **Turn off** takes it down.",
      },
    ],
  },
  {
    id: "administration",
    title: "Administration",
    summary: "Users, roles, programs and rules, settings, backups, View Analytics, the App Log and historical reports.",
    anyOf: ["admin.users", "admin.rbac", "admin.programs", "admin.settings", "admin.backup", "admin.analytics", "admin.audit"],
    blocks: [
      {
        terms: [
          ["Users", "**Invite user** emails someone a link to set their own name and password (it expires in 7 days and works once); pending invitations are listed with **Resend** (a new link) and revoke. If email isn't set up or fails, you get the link to send yourself. **Add user** creates an account with a temporary password instead. Change roles; the key icon (**Reset password**) emails the person a reset link (or shows you the link if the email can't be sent), or sets a temporary password instead; **Deactivate** or **Reactivate** accounts."],
          ["Roles & Access", "A grid of roles and permissions. The built-in Admin role always has everything; add roles for other teams as needed."],
          ["Teams", "The **Team responsible** choices for violation reviews and issues. **Add team**, rename it or give it a description (the pencil), change the order with the arrows, and **Turn off** a team you no longer use: it leaves the pickers but stays on the reviews and issues that have it. A new name shows everywhere at once, except on published scorecards, which keep the name they were generated with until regenerated. Only a team nothing uses can be deleted. A team can also have **Email** addresses, To and Cc (several separated by commas): picking it in Logistics › **Send Email** sends to them."],
          ["Programs & Rules", "Each program's metrics, goals and offset rules (with the fiscal month they take effect, so past months keep their rules), dispute reason codes with required documents, the SPM sheet names, each program's **Vendor #s** (THD's vendor numbers for it, as in POM's Vendor # and SPM's M-Vendor; one program per number; the numbers found in the data and not yet on a program are offered below the box, with their POM and SPM PO counts) and **Column mappings** from THD's column names to the platform's fields."],
          ["Settings", "**Report periods** (month received or THD fiscal month), the **Public dashboard**, **Email Configuration (MS Graph)** (whether email is set up for invitations and password resets, the sender, and **Send Test**; every email the platform sends ends with a note that the mailbox isn't monitored and to use Reply All) and **Custom Branding** (site name and logo) and **SOP documents** (the SOP PDFs: **Add SOP** with a title, the PDF and the roles it is for; **Replace PDF** when an SOP is updated, keeping its title and roles; each role finds its SOPs at the bottom of the Help & Docs contents). **WMS report link**: the address **Sync WMS lines** in Logistics retrieves, and its **Sync schedule** (off, or every 15 or 30 minutes, every 1, 2, 4, 6 or 12 hours, or once a day): the server then retrieves and imports the report by itself, and the card shows the next scheduled sync and how the last one went (a failed one is tried again at the next interval and logged in the App Log). **Channels**: each channel's CUST_NUM value from the WMS report (matched exactly) and name; Logistics filters POs, shipments and UPS parcels by it. **Warehouses**: each warehouse's OrderNumber prefix (the start of the WMS report's OrderNumber, e.g. 3-) and name; Logistics shows, filters and sorts POs and shipments by it, and changes show at once. Each warehouse also has the **Packing slip ship-from** name and address the Packing Slip Generator prints. **UPS tracking**: the UPS Developer Portal client ID and secret for UPS parcel tracking (the secret is never shown again; **Test connection** checks them with UPS), and its **Refresh schedule** (off, or every 15 or 30 minutes, every 1, 2, 4, 6 or 12 hours, or once a day; **Save schedule**): the server then asks UPS for the latest status of every parcel not delivered yet, up to 600 a run, and the card shows the next scheduled refresh and how the last one went (a failed one is tried again at the next interval and logged in the App Log)."],
          ["Backup & Restore", "**Back up now** saves everything, attachments included, on the server; download any backup, or restore one (type RESTORE to confirm; a safety backup is taken first)."],
          ["View Analytics", "Hits on each published scorecard, in the app and through its public link: **Hits** (views plus PDF and Excel downloads), **Unique sessions** (a session is one browser's visit and ends after 30 minutes without activity), **Signed-in users**, and **Public-link hits**. Open a scorecard for hits per day, the signed-in users who opened it, and the latest hits. Choose the period at the top right."],
          ["App Log", "Every event in the platform, newest first: sign-ins, **failed sign-ins** (with the email typed and the reason), report work, imports, reviews, disputes, scorecards, feedback, exports, and changes to users, roles, configuration and backups. Filter by search text, user, category and dates; **Show all** opens an event's full details; **Export CSV** downloads what the filters show."],
        ],
      },
      { h: "Historical reports" },
      {
        p: "On **Compliance Reports**, **Historical reports** turns each archived month without a report into a published, auto-reviewed report: violations accepted as THD reported them, and dispute results from THD's own data. Its **Rebuild** option regroups them after changing the report period setting or the calculations.",
      },
      { h: "Updating the server" },
      {
        p: "From the app folder on the server run **./scripts/deploy.sh**. It backs up the database, pulls the latest code, installs, applies database changes, builds, restarts the service and checks the site, and puts the previous version back if the build or restart fails.",
      },
    ],
  },
  {
    id: "faq",
    title: "Questions and troubleshooting",
    summary: "Common surprises and what to do about them.",
    blocks: [
      { h: "A metric shows “—” instead of a percentage" },
      { p: "The export lists only violations, so there's no total to divide by. Enter the program's **Lines** for that compliance period on the report." },
      { h: "My change doesn't show on the scorecard" },
      { p: "Scorecards are snapshots. Use **Refresh scorecards** on Compliance Reports to bring every published scorecard up to date, or regenerate one in the Scorecard stage. Warehouse feedback is the exception: it shows straight away." },
      { h: "The import says some sheets only update existing lines" },
      { p: "Those sheets belong to the report's other compliance period. Import them in that period's box (or in the report for that month) to add their lines." },
      { h: "A Copy button doesn't copy" },
      { p: "Some browsers block copying on internal (http) addresses. Select the text in the box and press Ctrl+C instead." },
      { h: "The carrier picked up before the estimated ship date. Is that a violation?" },
      {
        p: "Not for On Time. THD's On Time rules only count shipping late: RDC and DFC collect shipments are on time when the shipment was marked Ready to Ship in TMS by 11 AM local time, 2 business days before the PO's ship-by date (the estimated ship date, ESD), with a pickup request date on or before the ESD; SYNC orders when the actual ship date is on or before the ESD; prepaid shipments when the trailer checks in on or before the expected delivery date; US Drop Ship lines when they are ship-confirmed on or before the expected ship date. An early pickup meets all of these.",
      },
      { p: "An early pickup can still cause **other** violations, so check them:" },
      {
        list: [
          "**Late or missing ASN**: the ASN must reach THD before the trailer checks in (send it as soon as the trailer is sealed). An unexpected early pickup shortens that window. Late ASN $250, missing ASN $1,000.",
          "**TMS Shipment ID**: if the load leaves before the shipment is accepted in TMS, or on a different carrier or load than the one tendered, the ASN can carry a missing or wrong TMS Shipment ID ($100).",
          "**Fill Rate**: if the truck leaves before every unit is staged, the units left behind are a short shipment against the PO.",
          "**Routing Guide**: a carrier other than the one THD routed picking up the load is a routing guide violation.",
        ],
      },
      {
        p: "The platform takes compliant or non-compliant from THD's export; it doesn't re-judge it. If THD ever flags an early pickup as late, dispute it with the TMS RTS time and pickup request date. Log early pickups in the **Issue Log** the day they happen (RTS time, pickup request date, actual pickup time, carrier, BOL/PRO) so the evidence is ready.",
      },
      { h: "I can't see a page someone else uses" },
      { p: "Your role doesn't include it. An administrator can change your role under Admin › Users, or what the role can do under Admin › Roles & Access." },
    ],
  },
  {
    id: "glossary",
    title: "Glossary",
    summary: "The terms used across the platform.",
    blocks: [
      {
        terms: [
          ["SPM", "THD's Supplier Performance Management, on supplierhub.homedepot.com, where the compliance exports come from."],
          ["Program", "A THD compliance program: US Drop Ship, US RDC, US DFC, US Transportation, Data Quality Compliance, Invoice Timeliness."],
          ["Metric", "One measure within a program, such as Fill Rate, On Time, Missing ASN or Routing Guide. Each has a goal and an offset rule."],
          ["Offset", "The amount THD charges for a violation (a chargeback): a flat amount, or a percentage of the goods' value."],
          ["Pre-dispute / post-dispute", "Before and after disputes and Cancelled / Resolved decisions are applied."],
          ["Fiscal month", "THD's month, YYYYMM, with month 01 = February."],
          ["Month received", "The report a line was imported into; the default way reports group lines."],
          ["Compliance period", "On-Time & Fill Rate (two months behind) or All other data."],
          ["Package ID", "THD's reference for a batch of chargebacks, shown on the remittance and entered on the report."],
          ["PO record", "One use of a PO number (number plus PO create date), since THD reuses numbers."],
          ["Scorecard snapshot", "The frozen copy of a report's results that published scorecards show."],
        ],
      },
    ],
  },
];

/** Topics a role can see; `all` shows every topic */
export function helpTopicsFor(permissions: Set<Permission>, all = false): HelpTopic[] {
  return HELP_TOPICS.filter((t) => all || !t.anyOf || t.anyOf.some((p) => permissions.has(p)));
}

/** Everything a topic says, for searching */
export function helpText(topic: HelpTopic): string {
  const parts: string[] = [topic.title, topic.summary];
  for (const b of topic.blocks) {
    if ("h" in b) parts.push(b.h);
    else if ("p" in b) parts.push(b.p);
    else if ("note" in b) parts.push(b.note);
    else if ("steps" in b) parts.push(...b.steps);
    else if ("list" in b) parts.push(...b.list);
    else parts.push(...b.terms.flat());
  }
  return parts.join(" ").replace(/\*\*/g, "").toLowerCase();
}

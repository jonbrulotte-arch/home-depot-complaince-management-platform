"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Clock, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiFetch } from "@/lib/client-api";
import { UPS_REFRESH_OPTIONS } from "@/lib/logistics/sync-schedule";

interface UpsSchedule {
  minutes: number;
  /** The next scheduled run, as shown; null when the schedule is off */
  nextAt: string | null;
  /** The last scheduled run */
  last: { at: string; ok: boolean; message: string } | null;
}

/**
 * UPS Tracking API credentials for Logistics, and how often the server refreshes UPS tracking on its own.
 * The saved secret is never shown; leave it empty to keep it.
 */
export function UpsSettings({ initial, schedule }: { initial: { clientId: string | null; hasSecret: boolean; testMode: boolean }; schedule: UpsSchedule }) {
  const router = useRouter();
  const [clientId, setClientId] = useState(initial.clientId ?? "");
  const [secret, setSecret] = useState("");
  const [testMode, setTestMode] = useState(initial.testMode);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const configured = Boolean(initial.clientId && initial.hasSecret);
  const changed = clientId.trim() !== (initial.clientId ?? "") || Boolean(secret.trim()) || testMode !== initial.testMode;

  async function run(label: string, fn: () => Promise<unknown>, ok: string) {
    setBusy(label);
    setMsg(null);
    try {
      await fn();
      setMsg({ ok: true, text: ok });
      setSecret("");
      router.refresh();
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : "Something went wrong" });
    } finally {
      setBusy(null);
    }
  }
  const body = () => ({ clientId: clientId.trim(), clientSecret: secret.trim() || undefined, testMode });

  return (
    <Card id="ups" className="scroll-mt-6">
      <CardHeader className="flex flex-row items-start justify-between space-y-0">
        <div className="space-y-1.5">
          <CardTitle className="flex items-center gap-2">
            UPS tracking
            {configured ? <Badge variant="success">Set up</Badge> : <Badge variant="secondary">Not set up</Badge>}
          </CardTitle>
          <CardDescription>
            Credentials of an app on the UPS Developer Portal (developer.ups.com) with the <strong>Tracking</strong> API. Logistics uses them to show the status of UPS parcels. The secret is stored here and
            never shown again; leave it empty to keep the saved one.
          </CardDescription>
        </div>
        <Button onClick={() => run("save", () => apiFetch("/api/admin/settings/ups", { method: "PUT", body: body() }), "Saved.")} disabled={Boolean(busy) || !changed || !clientId.trim() || (!secret.trim() && !initial.hasSecret)}>
          {busy === "save" ? "Saving…" : "Save"}
        </Button>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid gap-3 md:grid-cols-2">
          <div>
            <label htmlFor="ups-id" className="mb-1.5 block text-sm font-medium text-gray-700">
              Client ID
            </label>
            <Input id="ups-id" value={clientId} onChange={(e) => setClientId(e.target.value)} autoComplete="off" />
          </div>
          <div>
            <label htmlFor="ups-secret" className="mb-1.5 block text-sm font-medium text-gray-700">
              Client secret
            </label>
            <Input id="ups-secret" type="password" value={secret} onChange={(e) => setSecret(e.target.value)} autoComplete="new-password" placeholder={initial.hasSecret ? "Saved: leave empty to keep it" : ""} />
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input type="checkbox" className="h-4 w-4 rounded border-gray-300" checked={testMode} onChange={(e) => setTestMode(e.target.checked)} />
          Use UPS&apos;s test environment (wwwcie.ups.com) instead of production
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" disabled={Boolean(busy) || !clientId.trim() || (!secret.trim() && !initial.hasSecret)} onClick={() => run("test", () => apiFetch("/api/admin/settings/ups/test", { body: body() }), "UPS accepted the credentials.")}>
            {busy === "test" ? "Testing…" : "Test connection"}
          </Button>
          {configured && (
            <Button
              variant="ghost"
              size="sm"
              disabled={Boolean(busy)}
              onClick={() => confirm("Remove the UPS credentials? UPS tracking stops until they're added again.") && run("clear", () => apiFetch("/api/admin/settings/ups", { method: "PUT", body: { clientId: "", testMode: false, clear: true } }), "Removed.")}
            >
              Remove
            </Button>
          )}
          {msg && <span className={`text-sm ${msg.ok ? "text-green-700" : "text-red-700"}`}>{msg.text}</span>}
        </div>
        <RefreshSchedule schedule={schedule} configured={configured} />
      </CardContent>
    </Card>
  );
}

/** Refresh schedule: how often the server asks UPS for the latest tracking by itself */
function RefreshSchedule({ schedule, configured }: { schedule: UpsSchedule; configured: boolean }) {
  const router = useRouter();
  const [minutes, setMinutes] = useState(schedule.minutes);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const { nextAt, last } = schedule;

  async function save() {
    setBusy(true);
    setMsg(null);
    try {
      await apiFetch("/api/admin/settings/ups-schedule", { method: "PUT", body: { minutes } });
      setMsg({ ok: true, text: "Saved." });
      router.refresh();
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : "Could not save" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2 border-t border-gray-200 pt-4">
      <label htmlFor="ups-schedule" className="block text-sm font-medium text-gray-700">
        Refresh schedule
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <div className="w-full max-w-xs">
          <Select value={String(minutes)} onValueChange={(v) => setMinutes(Number(v))} disabled={!configured}>
            <SelectTrigger id="ups-schedule">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {UPS_REFRESH_OPTIONS.map((o) => (
                <SelectItem key={o.minutes} value={String(o.minutes)}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button variant="outline" size="sm" onClick={save} disabled={busy || !configured || minutes === schedule.minutes}>
          {busy ? "Saving…" : "Save schedule"}
        </Button>
        {msg && <span className={`text-sm ${msg.ok ? "text-green-700" : "text-red-700"}`}>{msg.text}</span>}
      </div>
      <p className="text-xs text-gray-500">
        How often the server asks UPS for the latest status of the parcels on <strong>Logistics › UPS parcels</strong> by itself, while it is running: every UPS number not delivered yet (up to 600 a run). A new
        schedule starts within a minute of saving (or one interval after the last scheduled refresh). A refresh that fails is tried again at the next interval and is logged in the App Log.
        {!configured && " Save the UPS credentials first."}
      </p>
      {configured && (nextAt || last) && (
        <div className="space-y-1 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm">
          {nextAt && (
            <p className="flex items-center gap-2 text-gray-700">
              <Clock className="h-4 w-4 shrink-0 text-gray-400" />
              Next scheduled refresh: {nextAt}
            </p>
          )}
          {last && (
            <p className={`flex items-start gap-2 ${last.ok ? "text-gray-700" : "text-red-700"}`}>
              {last.ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-600" /> : <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />}
              <span>
                Last scheduled refresh {last.at}: {last.message}
              </span>
            </p>
          )}
        </div>
      )}
    </div>
  );
}

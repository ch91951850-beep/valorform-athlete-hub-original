// Admin diagnostic surfaced on the Billing tab: confirms Apple Pay, Google
// Pay, PayPal, Link and Card are enabled in Stripe LIVE so customers can pay.
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, XCircle, CreditCard, Loader2, RefreshCw, PlayCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

type Check = { method: string; enabled: boolean; detail: string };
type Result = {
  ok: boolean;
  mode: string;
  configurationId: string | null;
  checks: Check[];
  accountCaps: { country: string | null; card_payments: string; paypal_payments: string; link_payments: string };
};

type CronResult = {
  ok: boolean;
  mode: string;
  emailed: boolean;
  source: string;
  disabled: { method: string; detail: string }[];
  all: { method: string; enabled: boolean; detail: string }[];
};

type Snapshot = {
  created_at: string;
  source: string;
  mode: string;
  alert_sent: boolean;
  snapshot: { methods?: Record<string, string> };
};

export const StripePaymentMethodsCheck = ({ autoRun = false }: { autoRun?: boolean }) => {
  const [busy, setBusy] = useState(false);
  const [cronBusy, setCronBusy] = useState(false);
  const [data, setData] = useState<Result | null>(null);
  const [cronResult, setCronResult] = useState<CronResult | null>(null);
  const [lastSnap, setLastSnap] = useState<Snapshot | null>(null);

  const loadLastSnap = async () => {
    const { data } = await supabase
      .from("stripe_pm_snapshots")
      .select("created_at, source, mode, alert_sent, snapshot")
      .order("created_at", { ascending: false })
      .limit(1);
    if (data?.[0]) setLastSnap(data[0] as Snapshot);
  };

  const run = async () => {
    setBusy(true);
    try {
      const { data, error } = await supabase.functions.invoke("stripe-payment-methods-check");
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setData(data as Result);
      if (data.ok) toast.success("All payment methods are enabled in Stripe LIVE");
      else toast.warning("Some payment methods are not enabled — see details");
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Check failed";
      if (!/Admin only|Unauthorized/i.test(msg)) toast.error(msg);
      setData(null);
    } finally {
      setBusy(false);
    }
  };

  const runDailyCronNow = async () => {
    setCronBusy(true);
    setCronResult(null);
    try {
      const { data, error } = await supabase.functions.invoke("payment-methods-daily-check", {
        headers: { "x-invocation-source": "manual" },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setCronResult(data as CronResult);
      const r = data as CronResult;
      if (r.ok) toast.success(`Cron OK — all methods enabled (${r.mode})`);
      else toast.warning(`Cron found ${r.disabled.length} disabled method(s)${r.emailed ? " — alert email queued" : ""}`);
      await loadLastSnap();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Cron run failed");
    } finally {
      setCronBusy(false);
    }
  };

  useEffect(() => {
    loadLastSnap();
    if (autoRun) run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoRun]);

  return (
    <Card className="bg-card border-border">
      <CardHeader className="flex flex-row items-center justify-between gap-2">
        <CardTitle className="flex items-center gap-2 text-foreground">
          <CreditCard className="h-5 w-5 text-primary" /> Customer payment methods (Stripe)
        </CardTitle>
        <Button variant="outline" size="sm" onClick={run} disabled={busy}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
        </Button>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground">
          Checks that Apple Pay, Google Pay, PayPal, Link and Card are turned on in your live Stripe
          account so customers can actually complete checkout.
        </p>

        {lastSnap && (
          <div className="text-xs text-muted-foreground flex flex-wrap items-center gap-2">
            <span>Last automated check:</span>
            <Badge variant="outline">{new Date(lastSnap.created_at).toLocaleString()}</Badge>
            <Badge variant="outline">source: {lastSnap.source}</Badge>
            <Badge variant="outline">{lastSnap.mode}</Badge>
            {lastSnap.alert_sent && <Badge variant="destructive">alert sent</Badge>}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {!data && !busy && (
            <Button onClick={run} size="sm">Run check</Button>
          )}
          <Button onClick={runDailyCronNow} size="sm" variant="secondary" disabled={cronBusy}>
            {cronBusy ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <PlayCircle className="h-4 w-4 mr-2" />}
            Run daily cron now
          </Button>
        </div>

        {cronResult && (
          <div className={`p-3 rounded border text-xs ${cronResult.ok ? "border-green-500/40 bg-green-500/5" : "border-destructive/40 bg-destructive/5"}`}>
            <p className="font-medium text-foreground mb-1">
              Cron result ({cronResult.mode}) · {cronResult.ok ? "all enabled" : `${cronResult.disabled.length} disabled`}{cronResult.emailed ? " · email sent" : ""}
            </p>
            <ul className="space-y-0.5">
              {cronResult.all.map((c, i) => (
                <li key={i} className={c.enabled ? "text-foreground" : "text-destructive"}>
                  {c.enabled ? "✓" : "✗"} {c.method} — <span className="opacity-75">{c.detail}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {data && (
          <>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <Badge variant={data.mode === "live" ? "default" : "outline"}>
                Stripe {data.mode.toUpperCase()}
              </Badge>
              {data.accountCaps.country && <Badge variant="outline">Country: {data.accountCaps.country}</Badge>}
              {data.configurationId && <span className="text-muted-foreground font-mono">{data.configurationId}</span>}
            </div>
            <div className={`p-3 rounded border ${data.ok ? "border-green-500/40 bg-green-500/5" : "border-destructive/40 bg-destructive/5"}`}>
              <div className="space-y-2">
                {data.checks.map((c, i) => (
                  <div key={i} className="flex items-start gap-2 text-sm">
                    {c.enabled
                      ? <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                      : <XCircle className="h-4 w-4 text-destructive mt-0.5 shrink-0" />}
                    <div>
                      <p className="font-medium text-foreground">{c.method}</p>
                      <p className="text-xs text-muted-foreground">{c.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Account capabilities · card: <span className="font-mono">{data.accountCaps.card_payments}</span>
              {" · "}paypal: <span className="font-mono">{data.accountCaps.paypal_payments}</span>
              {" · "}link: <span className="font-mono">{data.accountCaps.link_payments}</span>
            </p>
          </>
        )}
      </CardContent>
    </Card>
  );
};

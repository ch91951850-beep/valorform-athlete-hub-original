// Admin smoke test: switches a real Stripe subscription between 1/2/3-month
// packs and asserts billing history is preserved and the change takes effect
// at next renewal (no immediate proration invoice). Restores the original
// plan at the end so the run is non-destructive.
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { CheckCircle2, XCircle, FlaskConical, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

type Step = {
  label: string; priceId: string; subscriptionId: string;
  historyPreserved: boolean; appliesAtPeriodEnd: boolean;
  newInvoiceCreated: boolean; ok: boolean; detail: string;
};
type Result = { ok: boolean; subscriptionId: string; originalPriceId: string; restored: boolean; steps: Step[] };
type LogRow = {
  id: string; stripe_subscription_id: string | null; from_price_id: string | null;
  to_price_id: string | null; history_preserved: boolean | null; applies_at_period_end: boolean | null;
  result: string; notes: string | null; created_at: string;
};

export const PlanSwitchSmokeTestButton = () => {
  const [subId, setSubId] = useState("");
  const [busy, setBusy] = useState(false);
  const [data, setData] = useState<Result | null>(null);
  const [log, setLog] = useState<LogRow[]>([]);

  const loadLog = async () => {
    const { data } = await supabase
      .from("plan_switch_smoke_log")
      .select("id, stripe_subscription_id, from_price_id, to_price_id, history_preserved, applies_at_period_end, result, notes, created_at")
      .order("created_at", { ascending: false })
      .limit(20);
    setLog((data as LogRow[] | null) || []);
  };

  useEffect(() => { loadLog(); }, []);

  const run = async () => {
    setBusy(true);
    setData(null);
    try {
      const { data, error } = await supabase.functions.invoke("plan-switch-smoke-test", {
        body: subId ? { subscriptionId: subId.trim() } : {},
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setData(data as Result);
      if (data.ok) toast.success("Plan switch test passed — history preserved, applies at next renewal");
      else toast.warning("Plan switch test had failures — see results");
      loadLog();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Test failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-foreground">
          <FlaskConical className="h-5 w-5 text-primary" /> Plan-switch smoke test (1 ↔ 2 ↔ 3-month)
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground">
          Switches your own subscription (the one bought with your admin email) through every pack tier and asserts:
          subscription ID unchanged (billing history preserved), no new invoice
          created (no immediate proration), and current period end unchanged
          (applies at next renewal). Original plan is restored at the end.
        </p>
        <div className="flex flex-wrap gap-2">
          <Input
            placeholder="sub_... (optional — must be your own subscription)"
            value={subId}
            onChange={e => setSubId(e.target.value)}
            className="max-w-md font-mono text-xs"
          />
          <Button onClick={run} disabled={busy}>
            {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <FlaskConical className="mr-2 h-4 w-4" />}
            Run smoke test
          </Button>
        </div>

        {data && (
          <div className={`p-3 rounded border space-y-2 ${data.ok ? "border-green-500/40 bg-green-500/5" : "border-destructive/40 bg-destructive/5"}`}>
            <div className="flex items-center gap-2 text-xs">
              <Badge variant="outline" className="font-mono">{data.subscriptionId}</Badge>
              <Badge variant={data.restored ? "default" : "destructive"}>
                {data.restored ? "Original plan restored" : "RESTORE FAILED — fix manually"}
              </Badge>
            </div>
            {data.steps.map((s, i) => (
              <div key={i} className="flex items-start gap-2 text-sm">
                {s.ok
                  ? <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                  : <XCircle className="h-4 w-4 text-destructive mt-0.5 shrink-0" />}
                <div className="text-xs">
                  <p className="font-medium text-foreground">→ {s.label}</p>
                  <p className="text-muted-foreground">{s.detail}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {log.length > 0 && (
          <div className="pt-2 border-t border-border">
            <p className="text-xs font-semibold text-foreground mb-2">Recent test runs</p>
            <div className="space-y-1 max-h-48 overflow-y-auto">
              {log.map(r => (
                <div key={r.id} className="text-[11px] font-mono p-2 bg-background border border-border rounded flex justify-between gap-2">
                  <span className="text-muted-foreground">{new Date(r.created_at).toLocaleString()}</span>
                  <span>{r.from_price_id?.slice(-6)} → {r.to_price_id?.slice(-6)}</span>
                  <Badge variant={r.result === "success" ? "default" : "destructive"} className="text-[10px]">
                    {r.result}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

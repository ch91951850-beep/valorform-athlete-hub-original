import { useEffect, useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Activity, RefreshCw, Loader2, CheckCircle2, AlertTriangle, XCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

type Status = {
  mode: string;
  expectedUrl: string;
  registered: boolean;
  expectedEndpoint: { id: string; url: string; status: string; enabled_events: string[] } | null;
  otherEndpoints: { id: string; url: string; status: string }[];
  lastEvent: { event_id: string; event_type: string; processed_at: string } | null;
  recentFailures: { id: string; stage: string; event_type: string | null; error_message: string; created_at: string }[];
  signatureErrorCount24h: number;
};

export const StripeWebhookStatus = () => {
  const [data, setData] = useState<Status | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setErr(null);
    try {
      const { data: d, error } = await supabase.functions.invoke("stripe-webhook-status", { body: {} });
      if (error) throw error;
      if ((d as { error?: string })?.error) throw new Error((d as { error: string }).error);
      setData(d as Status);
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <Card className="bg-card border-border">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2 text-foreground">
          <Activity className="h-5 w-5 text-primary" /> Stripe webhook status
        </CardTitle>
        <Button variant="outline" size="sm" onClick={load} disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
        </Button>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        {err && <p className="text-destructive">{err}</p>}
        {!data && !err && <p className="text-muted-foreground">Loading…</p>}
        {data && (
          <>
            <div className="flex items-center gap-2">
              {data.registered ? (
                <Badge className="bg-green-600 text-white"><CheckCircle2 className="h-3 w-3 mr-1" /> Registered</Badge>
              ) : (
                <Badge variant="destructive"><XCircle className="h-3 w-3 mr-1" /> Not registered</Badge>
              )}
              <Badge variant="outline">{data.mode}</Badge>
              {data.expectedEndpoint && (
                <Badge variant={data.expectedEndpoint.status === "enabled" ? "default" : "destructive"}>
                  {data.expectedEndpoint.status}
                </Badge>
              )}
            </div>
            <div className="font-mono text-xs break-all text-muted-foreground">{data.expectedUrl}</div>
            {!data.registered && (
              <p className="text-xs text-destructive">
                Add this URL as a webhook endpoint in Stripe and update STRIPE_WEBHOOK_SECRET.
              </p>
            )}
            {data.expectedEndpoint && (
              <div className="text-xs text-muted-foreground">
                Subscribed events: {data.expectedEndpoint.enabled_events?.length ?? 0}
              </div>
            )}
            <div className="border-t border-border pt-2">
              <div className="text-xs text-muted-foreground">Last received event</div>
              {data.lastEvent ? (
                <div className="font-mono text-xs">
                  {new Date(data.lastEvent.processed_at).toLocaleString()} · {data.lastEvent.event_type}
                </div>
              ) : (
                <div className="text-xs text-destructive">None yet</div>
              )}
            </div>
            <div className="border-t border-border pt-2">
              <div className="text-xs text-muted-foreground flex items-center gap-1">
                {data.signatureErrorCount24h > 0 && <AlertTriangle className="h-3 w-3 text-destructive" />}
                Signature errors (24h): {data.signatureErrorCount24h}
              </div>
              {data.recentFailures.length > 0 && (
                <ul className="mt-1 space-y-1 max-h-40 overflow-y-auto">
                  {data.recentFailures.slice(0, 5).map(f => (
                    <li key={f.id} className="text-[11px] font-mono text-destructive/80 break-all">
                      [{f.stage}] {f.error_message.slice(0, 120)}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {data.otherEndpoints.length > 0 && (
              <div className="border-t border-border pt-2 text-xs text-muted-foreground">
                Other webhook endpoints in Stripe: {data.otherEndpoints.length}
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
};

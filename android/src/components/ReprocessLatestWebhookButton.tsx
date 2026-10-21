import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { RefreshCw, Loader2, Webhook } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const EVENT_TYPES = [
  { value: "any", label: "Any event (latest)" },
  { value: "checkout.session.completed", label: "checkout.session.completed" },
  { value: "invoice.payment_succeeded", label: "invoice.payment_succeeded" },
  { value: "invoice.payment_failed", label: "invoice.payment_failed" },
  { value: "customer.subscription.deleted", label: "customer.subscription.deleted" },
  { value: "charge.refunded", label: "charge.refunded" },
];

export const ReprocessLatestWebhookButton = () => {
  const [type, setType] = useState("any");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ eventId: string; eventType: string; createdAt: string; ok: boolean } | null>(null);

  const reprocess = async () => {
    setBusy(true);
    setResult(null);
    try {
      const { data, error } = await supabase.functions.invoke("reprocess-latest-webhook", {
        body: type === "any" ? {} : { eventType: type },
      });
      if (error) throw error;
      setResult({
        eventId: data.eventId,
        eventType: data.eventType,
        createdAt: data.createdAt,
        ok: !!data.ok,
      });
      if (data.ok) toast.success(`Reprocessed ${data.eventType}`);
      else toast.error(`Reprocess returned ${data.status}`);
    } catch (e) {
      console.error(e);
      toast.error(e instanceof Error ? e.message : "Reprocess failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-foreground">
          <Webhook className="h-5 w-5 text-primary" /> Reprocess latest Stripe webhook
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground">
          Fetches the most recent Stripe event (optionally filtered by type) and forwards it to the
          webhook handler. Useful when an alert fires and you want to re-run the latest event without
          re-charging anyone. Stripe idempotency record is cleared first.
        </p>
        <div className="flex flex-wrap gap-2">
          <Select value={type} onValueChange={setType}>
            <SelectTrigger className="w-full sm:w-72">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {EVENT_TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
            </SelectContent>
          </Select>
          <Button onClick={reprocess} disabled={busy}>
            {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
            Reprocess latest
          </Button>
        </div>
        {result && (
          <div className={`text-xs font-mono p-3 rounded border ${result.ok ? "border-green-500/40 bg-green-500/5" : "border-destructive/40 bg-destructive/5"}`}>
            <div>Event: {result.eventId}</div>
            <div>Type: {result.eventType}</div>
            <div>Created: {new Date(result.createdAt).toLocaleString()}</div>
            <div>Status: {result.ok ? "OK" : "FAILED"}</div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

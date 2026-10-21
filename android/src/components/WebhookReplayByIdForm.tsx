import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Play, Loader2, Bug } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

type Result = {
  ok: boolean;
  status: number;
  eventType?: string;
  response?: string;
  error?: string;
};

export const WebhookReplayByIdForm = () => {
  const [id, setId] = useState("");
  const [force, setForce] = useState(true);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  const run = async () => {
    const v = id.trim();
    if (!v) return;
    setBusy(true); setResult(null);
    try {
      const body = v.startsWith("cs_") ? { sessionId: v, force } : { eventId: v, force };
      const { data, error } = await supabase.functions.invoke("stripe-webhook-replay", { body });
      if (error) throw error;
      setResult(data as Result);
    } catch (e) {
      setResult({ ok: false, status: 0, error: e instanceof Error ? e.message : String(e) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-foreground">
          <Bug className="h-5 w-5 text-primary" /> Replay specific event / session
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground">
          Paste a Stripe event id (<code>evt_…</code>) or checkout session id (<code>cs_…</code>) and re-run it
          through the webhook handler. No new charges are made.
        </p>
        <div className="space-y-2">
          <Label htmlFor="replay-id">Event or session ID</Label>
          <Input
            id="replay-id"
            placeholder="evt_… or cs_…"
            value={id}
            onChange={e => setId(e.target.value)}
            className="font-mono"
          />
        </div>
        <div className="flex items-center gap-2">
          <Checkbox id="replay-force" checked={force} onCheckedChange={v => setForce(!!v)} />
          <Label htmlFor="replay-force" className="text-sm font-normal cursor-pointer">
            Force replay (clear idempotency record)
          </Label>
        </div>
        <Button onClick={run} disabled={busy || !id.trim()}>
          {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Play className="mr-2 h-4 w-4" />}
          Replay
        </Button>
        {result && (
          <div className={`text-xs font-mono p-3 rounded border ${result.ok ? "border-green-500/40 bg-green-500/5" : "border-destructive/40 bg-destructive/5"}`}>
            <div>Status: {result.ok ? "OK" : "FAILED"} ({result.status})</div>
            {result.eventType && <div>Type: {result.eventType}</div>}
            {result.error && <div className="text-destructive">Error: {result.error}</div>}
            {result.response && <div className="whitespace-pre-wrap break-all mt-1 text-muted-foreground">{result.response}</div>}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

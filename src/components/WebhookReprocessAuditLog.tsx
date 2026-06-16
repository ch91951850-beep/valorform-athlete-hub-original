import { useEffect, useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { History, RefreshCw, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

type Row = {
  id: string;
  admin_user_id: string | null;
  stripe_event_id: string | null;
  event_type: string | null;
  forced: boolean | null;
  result: string | null;
  notes: string | null;
  created_at: string;
};

export const WebhookReprocessAuditLog = () => {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from("webhook_replay_log")
      .select("id, admin_user_id, stripe_event_id, event_type, forced, result, notes, created_at")
      .order("created_at", { ascending: false })
      .limit(50);
    setRows((data as Row[] | null) || []);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <Card className="bg-card border-border">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2 text-foreground">
          <History className="h-5 w-5 text-primary" /> Webhook reprocess audit log
        </CardTitle>
        <Button variant="outline" size="sm" onClick={load} disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
        </Button>
      </CardHeader>
      <CardContent>
        {loading ? (
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        ) : rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">No reprocess runs yet.</p>
        ) : (
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {rows.map(r => {
              const ok = r.result === "success";
              return (
                <div key={r.id} className="p-3 bg-background border border-border rounded-md text-xs font-mono space-y-1">
                  <div className="flex flex-wrap justify-between items-center gap-2">
                    <span className="text-muted-foreground">{new Date(r.created_at).toLocaleString()}</span>
                    <Badge variant={ok ? "default" : "destructive"} className="text-[10px]">
                      {r.result || "unknown"}
                    </Badge>
                  </div>
                  <div className="text-foreground"><span className="text-muted-foreground">event:</span> {r.stripe_event_id || "—"}</div>
                  <div className="text-foreground"><span className="text-muted-foreground">type:</span> {r.event_type || "—"}</div>
                  {r.notes ? <div className="text-muted-foreground break-all">{r.notes}</div> : null}
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

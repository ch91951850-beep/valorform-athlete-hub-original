import { useEffect, useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollText, RefreshCw, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

type Row = {
  id: string;
  purchase_id: string | null;
  stripe_session_id: string | null;
  stripe_event_id: string | null;
  stage: string;
  status: string;
  message: string | null;
  created_at: string;
};

export const PurchaseAuditLogPanel = () => {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    let q = supabase.from("purchase_audit_log")
      .select("id, purchase_id, stripe_session_id, stripe_event_id, stage, status, message, created_at")
      .order("created_at", { ascending: false })
      .limit(200);
    const f = filter.trim();
    if (f) {
      // Try matching displayId by joining purchases first
      const { data: matches } = await supabase
        .from("purchases")
        .select("id, stripe_session_id")
        .or(`display_id.eq.${f},stripe_session_id.eq.${f}`)
        .limit(50);
      const ids = (matches || []).map(m => m.id);
      const sids = (matches || []).map(m => m.stripe_session_id).filter(Boolean);
      const orClauses = [
        ids.length ? `purchase_id.in.(${ids.join(",")})` : null,
        sids.length ? `stripe_session_id.in.(${sids.map(s => `"${s}"`).join(",")})` : null,
        f.startsWith("evt_") ? `stripe_event_id.eq.${f}` : null,
        f.startsWith("cs_") ? `stripe_session_id.eq.${f}` : null,
      ].filter(Boolean) as string[];
      if (orClauses.length) q = q.or(orClauses.join(","));
      else { setRows([]); setLoading(false); return; }
    }
    const { data } = await q;
    setRows((data as Row[] | null) || []);
    setLoading(false);
  }, [filter]);

  useEffect(() => { load(); }, [load]);

  const badgeFor = (status: string) =>
    status === "success" ? "default" : status === "skip" ? "secondary" : "destructive";

  return (
    <Card className="bg-card border-border">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2 text-foreground">
          <ScrollText className="h-5 w-5 text-primary" /> Purchase receipt audit log
        </CardTitle>
        <Button variant="outline" size="sm" onClick={load} disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
        </Button>
      </CardHeader>
      <CardContent className="space-y-3">
        <Input
          placeholder="Filter by displayId, cs_… or evt_…"
          value={filter}
          onChange={e => setFilter(e.target.value)}
          className="font-mono text-sm"
        />
        {loading ? (
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        ) : rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">No audit entries.</p>
        ) : (
          <div className="space-y-2 max-h-[28rem] overflow-y-auto">
            {rows.map(r => (
              <div key={r.id} className="p-3 bg-background border border-border rounded-md text-xs font-mono">
                <div className="flex justify-between items-center gap-2 mb-1">
                  <span className="text-muted-foreground">{new Date(r.created_at).toLocaleString()}</span>
                  <Badge variant={badgeFor(r.status)} className="text-[10px]">{r.stage} · {r.status}</Badge>
                </div>
                <div className="text-foreground/80">
                  {r.stripe_session_id || r.stripe_event_id || r.purchase_id || "—"}
                </div>
                {r.message && <div className="text-muted-foreground break-all mt-1">{r.message}</div>}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

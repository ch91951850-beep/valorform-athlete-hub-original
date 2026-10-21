import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowRightLeft, Search } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

type SwitchRow = {
  id: string;
  stripe_subscription_id: string | null;
  from_price_id: string | null;
  to_price_id: string | null;
  from_months: number | null;
  to_months: number | null;
  result: string;
  notes: string | null;
  created_at: string;
};

type PurchaseLookup = {
  display_id: string | null;
  user_email: string | null;
  period_end: string | null;
  plan_name: string | null;
};

const labelForMonths = (m: number | null) => (m ? `${m}-month` : "—");

export const PlanSwitchHistoryView = () => {
  const [rows, setRows] = useState<SwitchRow[]>([]);
  const [filter, setFilter] = useState("");
  const [lookup, setLookup] = useState<Record<string, PurchaseLookup>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const { data } = await supabase
        .from("plan_switch_smoke_log")
        .select("id, stripe_subscription_id, from_price_id, to_price_id, from_months, to_months, result, notes, created_at")
        .order("created_at", { ascending: false })
        .limit(200);
      const list = (data as SwitchRow[]) || [];
      setRows(list);

      const subIds = Array.from(new Set(list.map(r => r.stripe_subscription_id).filter(Boolean) as string[]));
      if (subIds.length > 0) {
        const { data: purchases } = await supabase
          .from("purchases")
          .select("stripe_subscription_id, display_id, user_email, period_end, plan_name")
          .in("stripe_subscription_id", subIds);
        const map: Record<string, PurchaseLookup> = {};
        (purchases || []).forEach((p) => {
          if (p.stripe_subscription_id) {
            map[p.stripe_subscription_id] = {
              display_id: p.display_id,
              user_email: p.user_email,
              period_end: p.period_end,
              plan_name: p.plan_name,
            };
          }
        });
        setLookup(map);
      }
      setLoading(false);
    })();
  }, []);

  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => {
      const meta = r.stripe_subscription_id ? lookup[r.stripe_subscription_id] : null;
      const display = (meta?.display_id || "").toLowerCase();
      const email = (meta?.user_email || "").toLowerCase();
      return display.includes(q) || email.includes(q) || (r.stripe_subscription_id || "").toLowerCase().includes(q);
    });
  }, [filter, rows, lookup]);

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-foreground">
          <ArrowRightLeft className="h-5 w-5 text-primary" />
          Customer plan switches
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Filter by purchase ID, email, or sub_id…"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="pl-9"
          />
        </div>

        {loading ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : filtered.length === 0 ? (
          <p className="text-sm text-muted-foreground">No plan switches recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead>Purchase ID</TableHead>
                  <TableHead>From → To</TableHead>
                  <TableHead>Switched at</TableHead>
                  <TableHead>Next renewal</TableHead>
                  <TableHead>Result</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((r) => {
                  const meta = r.stripe_subscription_id ? lookup[r.stripe_subscription_id] : null;
                  return (
                    <TableRow key={r.id}>
                      <TableCell className="text-xs">
                        {meta?.user_email || <span className="text-muted-foreground">unknown</span>}
                      </TableCell>
                      <TableCell>
                        {meta?.display_id ? (
                          <Badge variant="secondary" className="font-mono">#{meta.display_id}</Badge>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-xs">
                        {labelForMonths(r.from_months)} → <span className="font-semibold">{labelForMonths(r.to_months)}</span>
                      </TableCell>
                      <TableCell className="text-xs">{new Date(r.created_at).toLocaleString()}</TableCell>
                      <TableCell className="text-xs">
                        {meta?.period_end ? new Date(meta.period_end).toLocaleDateString() : "—"}
                      </TableCell>
                      <TableCell>
                        <Badge variant={r.result === "ok" ? "default" : "destructive"}>
                          {r.result}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

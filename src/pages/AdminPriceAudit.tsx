import { useEffect, useMemo, useState } from "react";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { INTENDED_PRICE_AMOUNTS_EUR } from "@/lib/intendedPrices";
import { Loader2, CheckCircle2, XCircle, AlertTriangle, RefreshCw } from "lucide-react";
import { toast } from "sonner";

interface AuditRow {
  priceId: string;
  amount: number | null;
  currency: string | null;
  active: boolean;
  recurring: string | null;
  error: string | null;
}

const fmtEur = (cents: number | null | undefined) =>
  cents == null ? "—" : `€${(cents / 100).toFixed(2)}`;

const AdminPriceAudit = () => {
  const { user, loading } = useUserProfile();
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [rows, setRows] = useState<AuditRow[]>([]);
  const [running, setRunning] = useState(false);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    if (loading) return;
    if (!user) return navigate("/login");
    supabase
      .from("user_roles").select("role").eq("user_id", user.id).eq("role", "admin").maybeSingle()
      .then(({ data }) => {
        const ok = !!data;
        setIsAdmin(ok);
        if (!ok) navigate("/");
      });
  }, [user, loading, navigate]);

  const intendedIds = useMemo(() => Object.keys(INTENDED_PRICE_AMOUNTS_EUR), []);

  const run = async () => {
    setRunning(true);
    try {
      const { data, error } = await supabase.functions.invoke("stripe-price-audit", {
        body: { priceIds: intendedIds },
      });
      if (error) throw error;
      setRows(data?.results ?? []);
      toast.success("Price audit complete");
    } catch (e) {
      toast.error(`Audit failed: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setRunning(false);
    }
  };

  useEffect(() => {
    if (isAdmin) run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin]);

  const enriched = useMemo(() => {
    return intendedIds.map((id) => {
      const intended = INTENDED_PRICE_AMOUNTS_EUR[id];
      const live = rows.find((r) => r.priceId === id);
      const match = live && live.amount === intended.amount && live.currency === "eur";
      return { id, intended, live, match };
    });
  }, [intendedIds, rows]);

  const filtered = useMemo(
    () =>
      enriched.filter(
        (r) =>
          !filter ||
          `${r.intended.label} ${r.id}`.toLowerCase().includes(filter.toLowerCase()),
      ).sort((a, b) => a.intended.label.localeCompare(b.intended.label)),
    [enriched, filter],
  );

  const stats = useMemo(() => {
    const total = enriched.length;
    const mismatches = enriched.filter((r) => r.live && !r.match).length;
    const errors = enriched.filter((r) => r.live?.error).length;
    return { total, mismatches, errors, ok: total - mismatches - errors };
  }, [enriched]);

  if (loading || isAdmin === null || !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-7xl">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-4xl font-bold text-foreground">Price Audit</h1>
            <Button onClick={run} disabled={running} variant="outline">
              {running ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <RefreshCw className="w-4 h-4 mr-2" />}
              Re-run audit
            </Button>
          </div>
          <p className="text-muted-foreground mb-6">
            Compares intended EUR amounts to live Stripe prices. Flags any mismatch
            (like the previous Evaluation €1 issue).
          </p>

          <div className="grid grid-cols-4 gap-4 mb-6">
            <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Total</div><div className="text-2xl font-bold text-foreground">{stats.total}</div></CardContent></Card>
            <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Matching</div><div className="text-2xl font-bold text-green-500">{stats.ok}</div></CardContent></Card>
            <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Mismatches</div><div className="text-2xl font-bold text-destructive">{stats.mismatches}</div></CardContent></Card>
            <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Errors</div><div className="text-2xl font-bold text-amber-500">{stats.errors}</div></CardContent></Card>
          </div>

          <Input
            placeholder="Filter by label or price ID…"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="max-w-md mb-6"
          />

          <Card className="bg-card border-border">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Item</TableHead>
                    <TableHead>Stripe Price ID</TableHead>
                    <TableHead>Intended</TableHead>
                    <TableHead>Live</TableHead>
                    <TableHead>Currency</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-medium text-foreground">{r.intended.label}</TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">{r.id}</TableCell>
                      <TableCell className="font-mono">{fmtEur(r.intended.amount)}</TableCell>
                      <TableCell className="font-mono">{fmtEur(r.live?.amount ?? null)}</TableCell>
                      <TableCell className="uppercase text-xs">{r.live?.currency ?? "—"}</TableCell>
                      <TableCell>
                        {!r.live ? (
                          <Badge variant="outline">Pending</Badge>
                        ) : r.live.error ? (
                          <Badge variant="destructive"><AlertTriangle className="w-3 h-3 mr-1" />{r.live.error}</Badge>
                        ) : r.match ? (
                          <Badge className="bg-green-500/10 text-green-600 border-green-500/30">
                            <CheckCircle2 className="w-3 h-3 mr-1" />Match
                          </Badge>
                        ) : (
                          <Badge variant="destructive">
                            <XCircle className="w-3 h-3 mr-1" />Mismatch
                          </Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default AdminPriceAudit;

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
import { Loader2, CheckCircle2, XCircle, AlertTriangle, RefreshCw, Download } from "lucide-react";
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
      const results: AuditRow[] = data?.results ?? [];
      setRows(results);

      // Build mismatch payload and notify admin (banner + email)
      const mismatches = intendedIds.flatMap((id) => {
        const intended = INTENDED_PRICE_AMOUNTS_EUR[id];
        const live = results.find((r) => r.priceId === id);
        if (!live) return [];
        const ok = !live.error && live.amount === intended.amount && live.currency === "eur";
        if (ok) return [];
        return [{
          priceId: id,
          label: intended.label,
          intendedCents: intended.amount,
          liveCents: live.amount,
          liveCurrency: live.currency,
          error: live.error,
        }];
      });
      if (mismatches.length > 0) {
        const { error: alertErr } = await supabase.functions.invoke("price-audit-alert", {
          body: { priceIds: mismatches.map((m) => m.priceId) },
        });
        if (alertErr) console.error("price-audit-alert failed", alertErr);
        toast.warning(`${mismatches.length} mismatch${mismatches.length > 1 ? "es" : ""} — admin notified`);
      } else {
        toast.success("Price audit complete — all prices match");
      }
    } catch (e) {
      toast.error(`Audit failed: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setRunning(false);
    }
  };

  const exportData = (format: "csv" | "json") => {
    const mismatches = enriched
      .filter((r) => r.live && (!r.match || r.live.error))
      .map((r) => ({
        label: r.intended.label,
        priceId: r.id,
        intended_eur: (r.intended.amount / 100).toFixed(2),
        live_amount: r.live?.amount != null ? (r.live.amount / 100).toFixed(2) : "",
        live_currency: r.live?.currency ?? "",
        active: r.live?.active ?? "",
        error: r.live?.error ?? "",
      }));
    let blob: Blob;
    let filename: string;
    if (format === "json") {
      blob = new Blob([JSON.stringify(mismatches, null, 2)], { type: "application/json" });
      filename = `price-audit-mismatches-${new Date().toISOString().slice(0, 10)}.json`;
    } else {
      const headers = ["label", "priceId", "intended_eur", "live_amount", "live_currency", "active", "error"];
      const csv = [
        headers.join(","),
        ...mismatches.map((m) =>
          headers.map((h) => `"${String((m as Record<string, unknown>)[h] ?? "").replace(/"/g, '""')}"`).join(","),
        ),
      ].join("\n");
      blob = new Blob([csv], { type: "text/csv" });
      filename = `price-audit-mismatches-${new Date().toISOString().slice(0, 10)}.csv`;
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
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
      <main id="main-content">
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-7xl">
          <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
            <h1 className="text-4xl font-bold text-foreground">Price Audit</h1>
            <div className="flex gap-2">
              <Button onClick={() => exportData("csv")} variant="outline" size="sm" disabled={stats.mismatches + stats.errors === 0}>
                <Download className="w-4 h-4 mr-2" />CSV
              </Button>
              <Button onClick={() => exportData("json")} variant="outline" size="sm" disabled={stats.mismatches + stats.errors === 0}>
                <Download className="w-4 h-4 mr-2" />JSON
              </Button>
              <Button onClick={run} disabled={running} variant="outline">
                {running ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <RefreshCw className="w-4 h-4 mr-2" />}
                Re-run audit
              </Button>
            </div>
          </div>
          <p className="text-muted-foreground mb-6">
            Compares intended EUR amounts to live Stripe prices. Mismatches are recorded
            in <code>price_audit_alerts</code> and emailed to the admin.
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
                    <TableHead>Expected Price ID</TableHead>
                    <TableHead>Intended (EUR)</TableHead>
                    <TableHead>Live amount</TableHead>
                    <TableHead>Live currency</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((r) => {
                    const wrongCurrency = r.live && r.live.currency && r.live.currency !== "eur";
                    return (
                      <TableRow key={r.id} className={r.live && !r.match ? "bg-destructive/5" : ""}>
                        <TableCell className="font-medium text-foreground">{r.intended.label}</TableCell>
                        <TableCell className="font-mono text-xs text-muted-foreground">{r.id}</TableCell>
                        <TableCell className="font-mono">{fmtEur(r.intended.amount)}</TableCell>
                        <TableCell className="font-mono">
                          {r.live?.amount != null ? (r.live.amount / 100).toFixed(2) : "—"}
                          {r.live && !r.match && !r.live.error && (
                            <span className="ml-2 text-xs text-destructive">
                              (Δ {r.live.amount != null ? ((r.live.amount - r.intended.amount) / 100).toFixed(2) : "?"})
                            </span>
                          )}
                        </TableCell>
                        <TableCell className={`uppercase text-xs ${wrongCurrency ? "text-destructive font-semibold" : ""}`}>
                          {r.live?.currency ?? "—"}
                          {wrongCurrency && <span className="ml-1">(expected EUR)</span>}
                        </TableCell>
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
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
      </main>
      <Footer />
    </div>
  );
};

export default AdminPriceAudit;

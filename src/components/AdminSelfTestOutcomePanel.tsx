import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AdminSelfTestCheckoutButton } from "@/components/AdminSelfTestCheckoutButton";
import { supabase } from "@/integrations/supabase/client";
import { CheckCircle2, Clock, Loader2, RefreshCw, Search, XCircle } from "lucide-react";

type AuditRow = {
  id: string;
  purchase_id: string | null;
  stripe_session_id: string | null;
  self_test_run_id: string | null;
  idempotency_key: string | null;
  stage: string;
  status: string;
  message: string | null;
  context: Record<string, unknown> | null;
  created_at: string;
};

type PurchaseRow = { id: string; display_id: string | null; stripe_session_id: string | null };
type EmailRow = { message_id: string | null; template_name: string; recipient_email: string; status: string; error_message: string | null; created_at: string };

const fmt = (iso?: string | null) => iso ? new Date(iso).toLocaleString() : "—";
const okStatuses = new Set(["success", "ok", "sent"]);
const failStatuses = new Set(["error", "failed", "dlq", "bounced", "complained"]);

const StatusBadge = ({ status }: { status?: string }) => {
  if (!status) return <Badge variant="outline"><Clock className="mr-1 h-3 w-3" />Pending</Badge>;
  if (okStatuses.has(status)) return <Badge className="bg-green-600"><CheckCircle2 className="mr-1 h-3 w-3" />{status}</Badge>;
  if (failStatuses.has(status)) return <Badge variant="destructive"><XCircle className="mr-1 h-3 w-3" />{status}</Badge>;
  return <Badge variant="secondary">{status}</Badge>;
};

export const AdminSelfTestOutcomePanel = ({ compact = false }: { compact?: boolean }) => {
  const [audits, setAudits] = useState<AuditRow[]>([]);
  const [purchases, setPurchases] = useState<Record<string, PurchaseRow>>({});
  const [emails, setEmails] = useState<Record<string, EmailRow>>({});
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [stage, setStage] = useState("all");
  const [result, setResult] = useState("all");

  const load = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from("purchase_audit_log")
      .select("id,purchase_id,stripe_session_id,self_test_run_id,idempotency_key,stage,status,message,context,created_at")
      .not("self_test_run_id", "is", null)
      .order("created_at", { ascending: false })
      .limit(600);
    const rows = (data as AuditRow[] | null) || [];
    setAudits(rows);

    const sessions = Array.from(new Set(rows.map((r) => r.stripe_session_id).filter(Boolean))) as string[];
    if (sessions.length) {
      const { data: ps } = await supabase.from("purchases").select("id,display_id,stripe_session_id").in("stripe_session_id", sessions);
      setPurchases(Object.fromEntries(((ps as PurchaseRow[] | null) || []).map((p) => [p.stripe_session_id || p.id, p])));
    }

    const messageIds = Array.from(new Set(rows.map((r) => r.idempotency_key).filter(Boolean))) as string[];
    if (messageIds.length) {
      const { data: es } = await supabase
        .from("email_send_log")
        .select("message_id,template_name,recipient_email,status,error_message,created_at")
        .in("message_id", messageIds)
        .order("created_at", { ascending: false });
      const latest: Record<string, EmailRow> = {};
      for (const e of ((es as EmailRow[] | null) || [])) if (e.message_id && !latest[e.message_id]) latest[e.message_id] = e;
      setEmails(latest);
    }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const runs = useMemo(() => {
    const grouped = new Map<string, AuditRow[]>();
    for (const row of audits) if (row.self_test_run_id) grouped.set(row.self_test_run_id, [...(grouped.get(row.self_test_run_id) || []), row]);
    return Array.from(grouped.entries()).map(([runId, rows]) => {
      const latest = rows[0];
      const created = rows.find((r) => r.stage === "admin_test_checkout_created") || rows[rows.length - 1];
      const webhook = rows.find((r) => r.stage === "webhook_received" || r.stage === "db_upsert");
      const clientQueued = rows.find((r) => r.stage === "self_test_client_email_queued");
      const clientEmail = clientQueued?.idempotency_key ? emails[clientQueued.idempotency_key] : undefined;
      const card = rows.find((r) => r.stage === "self_test_confirmation_card_shown");
      const failures = rows.filter((r) => failStatuses.has(r.status) || r.status === "error");
      const purchase = latest.stripe_session_id ? purchases[latest.stripe_session_id] : undefined;
      return { runId, rows, latest, created, webhook, clientQueued, clientEmail, card, failures, purchase };
    }).sort((a, b) => new Date(b.latest.created_at).getTime() - new Date(a.latest.created_at).getTime());
  }, [audits, emails, purchases]);

  const filtered = runs.filter((run) => {
    const text = `${run.runId} ${run.purchase?.display_id || ""} ${run.latest.stripe_session_id || ""} ${run.rows.map((r) => `${r.stage} ${r.status} ${r.message || ""}`).join(" ")}`.toLowerCase();
    const stageMatch = stage === "all" || run.rows.some((r) => r.stage === stage);
    const resultMatch = result === "all" || run.rows.some((r) => r.status === result) || run.clientEmail?.status === result;
    return (!query || text.includes(query.toLowerCase())) && stageMatch && resultMatch;
  });

  const stageOptions = Array.from(new Set(audits.map((r) => r.stage))).sort();
  const statusOptions = Array.from(new Set([...audits.map((r) => r.status), ...Object.values(emails).map((e) => e.status)])).sort();
  const shown = compact ? filtered.slice(0, 3) : filtered.slice(0, 10);

  return (
    <Card className="bg-card border-border">
      <CardHeader className="flex flex-row items-center justify-between gap-3">
        <CardTitle>Self-test outcome</CardTitle>
        <div className="flex gap-2">
          {compact && <Button variant="outline" size="sm" asChild><Link to="/admin/self-test">Open self-test log</Link></Button>}
          <Button variant="outline" size="sm" onClick={load} disabled={loading}>{loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}</Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {!compact && (
          <div className="grid gap-3 md:grid-cols-3">
            <div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-9" placeholder="Search run, order ID, session, stage…" value={query} onChange={(e) => setQuery(e.target.value)} /></div>
            <Select value={stage} onValueChange={setStage}><SelectTrigger><SelectValue placeholder="Email stage" /></SelectTrigger><SelectContent><SelectItem value="all">All stages</SelectItem>{stageOptions.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select>
            <Select value={result} onValueChange={setResult}><SelectTrigger><SelectValue placeholder="Email result" /></SelectTrigger><SelectContent><SelectItem value="all">All results</SelectItem>{statusOptions.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select>
          </div>
        )}

        <div className="overflow-x-auto">
          <Table>
            <TableHeader><TableRow><TableHead>Run / Order</TableHead><TableHead>Webhook processed</TableHead><TableHead>Client email sent</TableHead><TableHead>Confirmation card</TableHead><TableHead>Failures</TableHead><TableHead>Retry</TableHead></TableRow></TableHeader>
            <TableBody>
              {loading && <TableRow><TableCell colSpan={6} className="py-8 text-center text-muted-foreground">Loading…</TableCell></TableRow>}
              {!loading && shown.length === 0 && <TableRow><TableCell colSpan={6} className="py-8 text-center text-muted-foreground">No self-tests found.</TableCell></TableRow>}
              {shown.map((run) => {
                const ctx = (run.created?.context || {}) as { customerName?: string; customerEmail?: string; customerPhone?: string };
                return (
                  <TableRow key={run.runId}>
                    <TableCell className="text-xs"><div className="font-mono font-semibold">{run.runId}</div><div className="text-muted-foreground">{fmt(run.created?.created_at)}</div>{run.purchase && <Link className="text-primary underline" to={`/admin/orders?search=${run.purchase.display_id || run.purchase.id}`}>Order {run.purchase.display_id || run.purchase.id.slice(0, 8)}</Link>}</TableCell>
                    <TableCell><StatusBadge status={run.webhook?.status} /><div className="mt-1 text-xs text-muted-foreground">{fmt(run.webhook?.created_at)}</div></TableCell>
                    <TableCell><StatusBadge status={run.clientEmail?.status || run.clientQueued?.status} /><div className="mt-1 text-xs text-muted-foreground">{fmt(run.clientEmail?.created_at || run.clientQueued?.created_at)}</div>{run.clientEmail?.error_message && <div className="text-xs text-destructive">{run.clientEmail.error_message}</div>}</TableCell>
                    <TableCell><StatusBadge status={run.card?.status} /><div className="mt-1 text-xs text-muted-foreground">{fmt(run.card?.created_at)}</div></TableCell>
                    <TableCell className="text-xs">{run.failures.length ? <span className="text-destructive">{run.failures.map((f) => `${f.stage}: ${f.message || f.status}`).join("; ")}</span> : <span className="text-muted-foreground">—</span>}</TableCell>
                    <TableCell className="min-w-72"><AdminSelfTestCheckoutButton retryRunId={run.runId} defaultName={ctx.customerName} defaultEmail={ctx.customerEmail} defaultPhone={ctx.customerPhone} onCreated={load} /></TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
};
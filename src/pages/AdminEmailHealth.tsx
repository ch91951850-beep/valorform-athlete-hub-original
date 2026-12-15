import { useEffect, useMemo, useState } from "react";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useUserProfile } from "@/hooks/useUserProfile";
import { Navigate } from "react-router-dom";
import { Loader2, RefreshCcw } from "lucide-react";

type LogRow = {
  id: string;
  message_id: string | null;
  template_name: string | null;
  recipient_email: string | null;
  status: string | null;
  error_message: string | null;
  created_at: string;
};

const RANGES: Record<string, number> = { "24h": 1, "7d": 7, "30d": 30 };
const STATUSES = ["all", "sent", "pending", "dlq", "failed", "suppressed", "bounced", "complained"] as const;

const AdminEmailHealth = () => {
  const { user, loading: profileLoading } = useUserProfile();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [rows, setRows] = useState<LogRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState<keyof typeof RANGES>("7d");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [templateFilter, setTemplateFilter] = useState<string>("all");

  useEffect(() => {
    if (!user) return;
    supabase.rpc("has_role", { _user_id: user.id, _role: "admin" }).then(({ data }) => setIsAdmin(!!data));
  }, [user]);

  const load = async () => {
    setLoading(true);
    const since = new Date(Date.now() - RANGES[range] * 86400000).toISOString();
    const { data } = await supabase
      .from("email_send_log")
      .select("id, message_id, template_name, recipient_email, status, error_message, created_at")
      .gte("created_at", since)
      .order("created_at", { ascending: false })
      .limit(500);
    setRows((data as LogRow[]) || []);
    setLoading(false);
  };

  useEffect(() => { if (isAdmin) load(); /* eslint-disable-next-line */ }, [isAdmin, range]);

  // Dedupe by message_id (latest row wins)
  const deduped = useMemo(() => {
    const map = new Map<string, LogRow>();
    for (const r of rows) {
      const key = r.message_id || r.id;
      if (!map.has(key)) map.set(key, r);
    }
    return [...map.values()];
  }, [rows]);

  const templates = useMemo(() => {
    const set = new Set<string>();
    deduped.forEach(r => r.template_name && set.add(r.template_name));
    return ["all", ...[...set].sort()];
  }, [deduped]);

  const filtered = deduped.filter(r =>
    (statusFilter === "all" || r.status === statusFilter) &&
    (templateFilter === "all" || r.template_name === templateFilter)
  );

  const counts = useMemo(() => {
    const c = { total: deduped.length, sent: 0, failed: 0, suppressed: 0 };
    for (const r of deduped) {
      if (r.status === "sent") c.sent++;
      else if (r.status === "dlq" || r.status === "failed" || r.status === "bounced" || r.status === "complained") c.failed++;
      else if (r.status === "suppressed") c.suppressed++;
    }
    return c;
  }, [deduped]);

  const badgeFor = (status: string | null) => {
    if (status === "sent") return <Badge className="bg-green-600 hover:bg-green-700">sent</Badge>;
    if (status === "pending") return <Badge variant="secondary">pending</Badge>;
    if (status === "suppressed") return <Badge className="bg-amber-500">suppressed</Badge>;
    return <Badge variant="destructive">{status ?? "unknown"}</Badge>;
  };

  if (profileLoading || isAdmin === null) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }
  if (!user) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/" replace />;

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main id="main-content">
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-4xl font-bold">Email Health</h1>
            <Button variant="outline" onClick={load} disabled={loading}>
              <RefreshCcw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refresh
            </Button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <Card><CardHeader><CardTitle className="text-sm text-muted-foreground">Total</CardTitle></CardHeader><CardContent className="text-3xl font-bold">{counts.total}</CardContent></Card>
            <Card><CardHeader><CardTitle className="text-sm text-muted-foreground">Sent</CardTitle></CardHeader><CardContent className="text-3xl font-bold text-green-600">{counts.sent}</CardContent></Card>
            <Card><CardHeader><CardTitle className="text-sm text-muted-foreground">Failed</CardTitle></CardHeader><CardContent className="text-3xl font-bold text-destructive">{counts.failed}</CardContent></Card>
            <Card><CardHeader><CardTitle className="text-sm text-muted-foreground">Suppressed</CardTitle></CardHeader><CardContent className="text-3xl font-bold text-amber-500">{counts.suppressed}</CardContent></Card>
          </div>

          <div className="flex flex-wrap gap-3 mb-4">
            <Select value={range} onValueChange={(v) => setRange(v as keyof typeof RANGES)}>
              <SelectTrigger className="w-[140px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="24h">Last 24h</SelectItem>
                <SelectItem value="7d">Last 7 days</SelectItem>
                <SelectItem value="30d">Last 30 days</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
              <SelectContent>{STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
            </Select>
            <Select value={templateFilter} onValueChange={setTemplateFilter}>
              <SelectTrigger className="w-[260px]"><SelectValue /></SelectTrigger>
              <SelectContent>{templates.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
            </Select>
          </div>

          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-muted">
                    <tr>
                      <th className="text-left p-3">Template</th>
                      <th className="text-left p-3">Recipient</th>
                      <th className="text-left p-3">Status</th>
                      <th className="text-left p-3">When</th>
                      <th className="text-left p-3">Error</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.slice(0, 100).map(r => (
                      <tr key={r.id} className="border-t border-border align-top">
                        <td className="p-3 font-mono text-xs">{r.template_name}</td>
                        <td className="p-3">{r.recipient_email}</td>
                        <td className="p-3">{badgeFor(r.status)}</td>
                        <td className="p-3 whitespace-nowrap">{new Date(r.created_at).toLocaleString()}</td>
                        <td className="p-3 text-xs text-muted-foreground max-w-xs break-words">{r.error_message ?? "—"}</td>
                      </tr>
                    ))}
                    {filtered.length === 0 && (
                      <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">No emails in range.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      </main>
      <Footer />
    </div>
  );
};

export default AdminEmailHealth;

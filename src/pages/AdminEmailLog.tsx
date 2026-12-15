import { useEffect, useMemo, useState } from "react";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, RefreshCw, CheckCircle2, XCircle, Clock, MailX } from "lucide-react";
import { format } from "date-fns";

type LogRow = {
  id: string;
  message_id: string | null;
  template_name: string;
  recipient_email: string;
  status: string;
  error_message: string | null;
  created_at: string;
};

const STATUS_COLOR: Record<string, string> = {
  sent: "bg-green-500/10 text-green-600 border-green-500/30",
  pending: "bg-amber-500/10 text-amber-600 border-amber-500/30",
  dlq: "bg-destructive/10 text-destructive border-destructive/40",
  failed: "bg-destructive/10 text-destructive border-destructive/40",
  suppressed: "bg-muted text-muted-foreground",
  bounced: "bg-destructive/10 text-destructive border-destructive/40",
  complained: "bg-destructive/10 text-destructive border-destructive/40",
};
const StatusIcon = ({ s }: { s: string }) => s === "sent" ? <CheckCircle2 className="w-3 h-3 mr-1" />
  : s === "pending" ? <Clock className="w-3 h-3 mr-1" />
  : s === "suppressed" ? <MailX className="w-3 h-3 mr-1" />
  : <XCircle className="w-3 h-3 mr-1" />;

const AdminEmailLog = () => {
  const { user, loading } = useUserProfile();
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [rows, setRows] = useState<LogRow[]>([]);
  const [fetching, setFetching] = useState(true);
  const [template, setTemplate] = useState("all");
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (loading) return;
    if (!user) return navigate("/login");
    supabase.from("user_roles").select("role").eq("user_id", user.id).eq("role", "admin").maybeSingle()
      .then(({ data }) => { const ok = !!data; setIsAdmin(ok); if (!ok) navigate("/"); });
  }, [user, loading, navigate]);

  const load = async () => {
    setFetching(true);
    const { data } = await supabase
      .from("email_send_log")
      .select("id,message_id,template_name,recipient_email,status,error_message,created_at")
      .order("created_at", { ascending: false })
      .limit(500);
    setRows((data as LogRow[]) ?? []);
    setFetching(false);
  };
  useEffect(() => { if (isAdmin) load(); }, [isAdmin]);

  // Deduplicate by message_id, keep latest
  const deduped = useMemo(() => {
    const seen = new Set<string>();
    const out: LogRow[] = [];
    for (const r of rows) {
      const key = r.message_id ?? r.id;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(r);
    }
    return out;
  }, [rows]);

  const templates = useMemo(() => Array.from(new Set(deduped.map(r => r.template_name))).sort(), [deduped]);

  const filtered = useMemo(() => deduped.filter(r =>
    (template === "all" || r.template_name === template) &&
    (status === "all" || r.status === status) &&
    (!search || `${r.recipient_email} ${r.template_name} ${r.error_message || ""}`.toLowerCase().includes(search.toLowerCase()))
  ), [deduped, template, status, search]);

  const stats = useMemo(() => ({
    total: deduped.length,
    sent: deduped.filter(r => r.status === "sent").length,
    pending: deduped.filter(r => r.status === "pending").length,
    failed: deduped.filter(r => ["dlq", "failed", "bounced", "complained"].includes(r.status)).length,
  }), [deduped]);

  if (loading || isAdmin === null || !isAdmin) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin" /></div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main id="main-content">
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-7xl">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-4xl font-bold text-foreground">Email Delivery Log</h1>
            <Button variant="outline" onClick={load} disabled={fetching}>
              {fetching ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <RefreshCw className="w-4 h-4 mr-2" />}
              Refresh
            </Button>
          </div>
          <p className="text-muted-foreground mb-6">Every receipt and notification email, queued or delivered. Deduplicated by message ID.</p>

          <div className="grid grid-cols-4 gap-4 mb-6">
            <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Total</div><div className="text-2xl font-bold">{stats.total}</div></CardContent></Card>
            <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Sent</div><div className="text-2xl font-bold text-green-500">{stats.sent}</div></CardContent></Card>
            <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Pending</div><div className="text-2xl font-bold text-amber-500">{stats.pending}</div></CardContent></Card>
            <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Failed</div><div className="text-2xl font-bold text-destructive">{stats.failed}</div></CardContent></Card>
          </div>

          <div className="flex flex-wrap gap-3 mb-4">
            <Input placeholder="Search recipient, template, error…" value={search} onChange={(e) => setSearch(e.target.value)} className="max-w-sm" />
            <Select value={template} onValueChange={setTemplate}>
              <SelectTrigger className="w-56"><SelectValue placeholder="Template" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All templates</SelectItem>
                {templates.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="w-40"><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="sent">Sent</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="dlq">Failed (DLQ)</SelectItem>
                <SelectItem value="suppressed">Suppressed</SelectItem>
                <SelectItem value="bounced">Bounced</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Card className="bg-card border-border">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>When</TableHead>
                    <TableHead>Template</TableHead>
                    <TableHead>Recipient</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Error</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.length === 0 && (
                    <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-12">No emails match these filters.</TableCell></TableRow>
                  )}
                  {filtered.map(r => (
                    <TableRow key={r.id}>
                      <TableCell className="text-sm text-muted-foreground whitespace-nowrap">{format(new Date(r.created_at), "MMM d, HH:mm:ss")}</TableCell>
                      <TableCell className="font-mono text-xs">{r.template_name}</TableCell>
                      <TableCell className="text-sm">{r.recipient_email}</TableCell>
                      <TableCell><Badge variant="outline" className={STATUS_COLOR[r.status] || ""}><StatusIcon s={r.status} />{r.status}</Badge></TableCell>
                      <TableCell className="text-xs text-destructive max-w-md truncate" title={r.error_message ?? ""}>{r.error_message || "—"}</TableCell>
                    </TableRow>
                  ))}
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

export default AdminEmailLog;

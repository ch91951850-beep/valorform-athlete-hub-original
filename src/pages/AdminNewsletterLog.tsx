import { useEffect, useState } from "react";
import { Navigation } from "@/components/Navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

type Row = {
  id: string; email: string; topic: string; tip_title: string;
  status: string; error_message: string | null; sent_at: string;
};

const AdminNewsletterLog = () => {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "sent" | "failed">("all");

  const load = async () => {
    setLoading(true);
    let q = supabase.from("newsletter_send_log")
      .select("id,email,topic,tip_title,status,error_message,sent_at")
      .order("sent_at", { ascending: false })
      .limit(200);
    if (filter !== "all") q = q.eq("status", filter);
    const { data } = await q;
    setRows((data ?? []) as Row[]);
    setLoading(false);
  };
  useEffect(() => { void load(); /* eslint-disable-next-line */ }, [filter]);

  const stats = {
    total: rows.length,
    sent: rows.filter((r) => r.status === "sent").length,
    failed: rows.filter((r) => r.status === "failed").length,
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="pt-24 pb-16 px-4">
        <div className="container mx-auto max-w-5xl space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold">Newsletter Send Log</h1>
            <div className="flex gap-2">
              {(["all", "sent", "failed"] as const).map((f) => (
                <Button key={f} size="sm" variant={filter === f ? "default" : "outline"} onClick={() => setFilter(f)}>
                  {f}
                </Button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <Card><CardHeader><CardTitle className="text-sm">Rows</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{stats.total}</CardContent></Card>
            <Card><CardHeader><CardTitle className="text-sm text-green-600">Sent</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{stats.sent}</CardContent></Card>
            <Card><CardHeader><CardTitle className="text-sm text-destructive">Failed</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{stats.failed}</CardContent></Card>
          </div>

          <Card>
            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="text-left p-3">Sent</th>
                    <th className="text-left p-3">Recipient</th>
                    <th className="text-left p-3">Topic</th>
                    <th className="text-left p-3">Tip</th>
                    <th className="text-left p-3">Status</th>
                    <th className="text-left p-3">Error</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={6} className="p-6 text-center text-muted-foreground">Loading…</td></tr>
                  ) : rows.length === 0 ? (
                    <tr><td colSpan={6} className="p-6 text-center text-muted-foreground">No entries</td></tr>
                  ) : rows.map((r) => (
                    <tr key={r.id} className="border-t border-border">
                      <td className="p-3 whitespace-nowrap text-xs font-mono">{new Date(r.sent_at).toLocaleString()}</td>
                      <td className="p-3">{r.email}</td>
                      <td className="p-3"><Badge variant="outline">{r.topic}</Badge></td>
                      <td className="p-3">{r.tip_title}</td>
                      <td className="p-3">
                        <Badge variant={r.status === "sent" ? "default" : "destructive"}>{r.status}</Badge>
                      </td>
                      <td className="p-3 text-destructive text-xs">{r.error_message ?? ""}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AdminNewsletterLog;

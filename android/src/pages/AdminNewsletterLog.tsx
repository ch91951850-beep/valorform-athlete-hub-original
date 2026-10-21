import { useEffect, useState } from "react";
import { Navigation } from "@/components/Navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

type Row = {
  id: string;
  email: string;
  topic: string | null;
  tip_title: string | null;
  status: string;
  error_message: string | null;
  sent_at: string;
  kind: string | null;
  language: string | null;
  resend_message_id: string | null;
  delivered_at: string | null;
  bounced_at: string | null;
  complained_at: string | null;
  opened_at: string | null;
  clicked_at: string | null;
};

type KindFilter = "all" | "welcome" | "tip";
type StatusFilter = "all" | "sent" | "failed" | "bounced" | "complained" | "delivered";
type LangFilter = "all" | "en" | "de" | "pl" | "nl";

const iso = (d: Date) => d.toISOString().slice(0, 10);
const today = new Date();
const weekAgo = new Date(Date.now() - 7 * 24 * 3600_000);

const AdminNewsletterLog = () => {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [kind, setKind] = useState<KindFilter>("all");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [lang, setLang] = useState<LangFilter>("all");
  const [from, setFrom] = useState<string>(iso(weekAgo));
  const [to, setTo] = useState<string>(iso(today));

  // Test-send panel state
  const [testEmail, setTestEmail] = useState("");
  const [testLang, setTestLang] = useState<"en" | "de" | "pl" | "nl">("en");
  const [testTopics, setTestTopics] = useState("nutrition,performance,psychology");
  const [sending, setSending] = useState(false);

  const load = async () => {
    setLoading(true);
    let q = supabase.from("newsletter_send_log")
      .select("*")
      .order("sent_at", { ascending: false })
      .limit(500);
    if (kind !== "all") q = q.eq("kind", kind);
    if (lang !== "all") q = q.eq("language", lang);
    if (status !== "all") {
      if (status === "delivered") q = q.not("delivered_at", "is", null);
      else q = q.eq("status", status);
    }
    if (from) q = q.gte("sent_at", `${from}T00:00:00Z`);
    if (to)   q = q.lte("sent_at", `${to}T23:59:59Z`);
    const { data, error } = await q;
    if (error) toast.error(error.message);
    setRows((data ?? []) as Row[]);
    setLoading(false);
  };
  useEffect(() => { void load(); /* eslint-disable-next-line */ }, [kind, status, lang, from, to]);

  const stats = {
    total: rows.length,
    sent: rows.filter((r) => r.status === "sent").length,
    delivered: rows.filter((r) => !!r.delivered_at).length,
    bounced: rows.filter((r) => r.status === "bounced" || !!r.bounced_at).length,
    complained: rows.filter((r) => r.status === "complained" || !!r.complained_at).length,
    failed: rows.filter((r) => r.status === "failed").length,
    welcome: rows.filter((r) => r.kind === "welcome").length,
  };

  const previewUrl = () => {
    const p = new URLSearchParams({
      preview: "welcome",
      lang: testLang,
      topics: testTopics,
    });
    return `https://xlsfqlezabkohyqoutac.functions.supabase.co/send-newsletter-confirmation?${p}`;
  };

  const runTestSend = async () => {
    if (!testEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(testEmail)) {
      toast.error("Enter a valid email");
      return;
    }
    setSending(true);
    const { data, error } = await supabase.functions.invoke("send-newsletter-confirmation", {
      body: {
        email: testEmail,
        testSend: true,
        testTo: testEmail,
        language: testLang,
        topics: testTopics.split(",").map((s) => s.trim()).filter(Boolean),
      },
    });
    setSending(false);
    if (error) toast.error(error.message);
    else toast.success(`Test sent (status ${(data as { welcome?: { status?: number } })?.welcome?.status ?? "?"})`);
  };

  const statusBadge = (r: Row) => {
    if (r.complained_at) return <Badge variant="destructive">complained</Badge>;
    if (r.bounced_at || r.status === "bounced") return <Badge variant="destructive">bounced</Badge>;
    if (r.status === "failed") return <Badge variant="destructive">failed</Badge>;
    if (r.delivered_at) return <Badge className="bg-green-600 hover:bg-green-700">delivered</Badge>;
    if (r.status === "sent") return <Badge>sent</Badge>;
    return <Badge variant="outline">{r.status}</Badge>;
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="pt-24 pb-16 px-4">
        <div className="container mx-auto max-w-6xl space-y-6">
          <div>
            <h1 className="text-3xl font-bold">Newsletter Send Log</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Welcome + daily-tip deliveries, with live Resend webhook status.
            </p>
          </div>

          {/* Filters */}
          <Card>
            <CardContent className="p-4 grid gap-3 md:grid-cols-5">
              <div>
                <Label className="text-xs">Kind</Label>
                <Select value={kind} onValueChange={(v) => setKind(v as KindFilter)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="welcome">Welcome</SelectItem>
                    <SelectItem value="tip">Daily tip</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Status</Label>
                <Select value={status} onValueChange={(v) => setStatus(v as StatusFilter)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="sent">Sent (accepted)</SelectItem>
                    <SelectItem value="delivered">Delivered</SelectItem>
                    <SelectItem value="bounced">Bounced</SelectItem>
                    <SelectItem value="complained">Complained</SelectItem>
                    <SelectItem value="failed">Failed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Language</Label>
                <Select value={lang} onValueChange={(v) => setLang(v as LangFilter)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="en">EN</SelectItem>
                    <SelectItem value="de">DE</SelectItem>
                    <SelectItem value="pl">PL</SelectItem>
                    <SelectItem value="nl">NL</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">From</Label>
                <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
              </div>
              <div>
                <Label className="text-xs">To</Label>
                <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
              </div>
            </CardContent>
          </Card>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
            {[
              ["Rows", stats.total],
              ["Welcome", stats.welcome],
              ["Sent", stats.sent],
              ["Delivered", stats.delivered],
              ["Bounced", stats.bounced],
              ["Failed", stats.failed],
            ].map(([label, val]) => (
              <Card key={String(label)}>
                <CardHeader className="pb-1"><CardTitle className="text-xs text-muted-foreground">{label}</CardTitle></CardHeader>
                <CardContent className="text-2xl font-bold">{val}</CardContent>
              </Card>
            ))}
          </div>

          {/* Preview & test send */}
          <Card>
            <CardHeader><CardTitle className="text-base">Welcome email preview & test send</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="grid gap-3 md:grid-cols-4">
                <div>
                  <Label className="text-xs">Language</Label>
                  <Select value={testLang} onValueChange={(v) => setTestLang(v as typeof testLang)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en">EN</SelectItem><SelectItem value="de">DE</SelectItem>
                      <SelectItem value="pl">PL</SelectItem><SelectItem value="nl">NL</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="md:col-span-2">
                  <Label className="text-xs">Topics (comma-separated)</Label>
                  <Input value={testTopics} onChange={(e) => setTestTopics(e.target.value)} />
                </div>
                <div>
                  <Label className="text-xs">Send test to</Label>
                  <Input type="email" value={testEmail} placeholder="you@example.com"
                    onChange={(e) => setTestEmail(e.target.value)} />
                </div>
              </div>
              <div className="flex gap-2 flex-wrap">
                <Button asChild variant="outline"><a href={previewUrl()} target="_blank" rel="noreferrer">Open HTML preview</a></Button>
                <Button onClick={runTestSend} disabled={sending}>{sending ? "Sending…" : "Send test welcome + first tip"}</Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Test sends are marked with a <code>[TEST]</code> subject prefix and do not touch subscriber records.
              </p>
            </CardContent>
          </Card>

          {/* Table */}
          <Card>
            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="text-left p-3">Sent</th>
                    <th className="text-left p-3">Recipient</th>
                    <th className="text-left p-3">Kind</th>
                    <th className="text-left p-3">Lang</th>
                    <th className="text-left p-3">Topic / Title</th>
                    <th className="text-left p-3">Status</th>
                    <th className="text-left p-3">Delivered</th>
                    <th className="text-left p-3">Error</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={8} className="p-6 text-center text-muted-foreground">Loading…</td></tr>
                  ) : rows.length === 0 ? (
                    <tr><td colSpan={8} className="p-6 text-center text-muted-foreground">No entries</td></tr>
                  ) : rows.map((r) => (
                    <tr key={r.id} className="border-t border-border align-top">
                      <td className="p-3 whitespace-nowrap text-xs font-mono">{new Date(r.sent_at).toLocaleString()}</td>
                      <td className="p-3 break-all">{r.email}</td>
                      <td className="p-3"><Badge variant="outline">{r.kind ?? "tip"}</Badge></td>
                      <td className="p-3 uppercase text-xs">{r.language ?? "—"}</td>
                      <td className="p-3">
                        {r.topic ? <Badge variant="secondary" className="mr-2">{r.topic}</Badge> : null}
                        <span className="text-xs text-muted-foreground">{r.tip_title}</span>
                      </td>
                      <td className="p-3">{statusBadge(r)}</td>
                      <td className="p-3 whitespace-nowrap text-xs font-mono">
                        {r.delivered_at ? new Date(r.delivered_at).toLocaleString() : "—"}
                      </td>
                      <td className="p-3 text-destructive text-xs max-w-[240px] break-words">{r.error_message ?? ""}</td>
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

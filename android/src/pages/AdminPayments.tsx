import { useEffect, useState, useMemo } from "react";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useNavigate } from "react-router-dom";
import { Loader2, AlertTriangle, TrendingUp, Activity, CalendarClock, Play, RefreshCw } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

type Purchase = {
  id: string; user_email: string; price_id: string; amount_cents: number;
  currency: string; plan_name: string | null; category: string | null;
  pack_type: string | null; duration: string | null; billing_mode: string;
  months_count: number | null; status: string; period_start: string | null;
  period_end: string | null; created_at: string;
  stripe_subscription_id: string | null;
  metadata: Record<string, unknown> | null;
};

const LOCATION_LABELS: Record<string, string> = {
  munich: "Munich & area",
  online: "Online",
};
const renderLocation = (p: { metadata: Record<string, unknown> | null; billing_mode: string }) => {
  const raw = (p.metadata?.service_location as string) || (p.billing_mode === "subscription" ? "online" : "");
  if (!raw) return "—";
  return LOCATION_LABELS[raw] || raw;
};
type Failure = {
  id: string; user_email: string | null; amount_cents: number | null; currency: string | null;
  decline_code: string | null; failure_message: string | null; created_at: string;
  stripe_subscription_id: string | null; stripe_invoice_id: string | null;
  next_payment_attempt: string | null;
};

const fmtMoney = (cents: number | null, ccy: string | null) =>
  cents == null ? "—" : new Intl.NumberFormat("en", { style: "currency", currency: (ccy || "eur").toUpperCase() }).format(cents / 100);

const AdminPayments = () => {
  const { user, loading: profileLoading } = useUserProfile();
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [failures, setFailures] = useState<Failure[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [currency, setCurrency] = useState<string>("all");
  const [category, setCategory] = useState<string>("all");
  const [status, setStatus] = useState<string>("all");

  useEffect(() => {
    if (profileLoading) return;
    if (!user) { navigate("/login"); return; }
    (async () => {
      const { data } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .eq("role", "admin")
        .maybeSingle();
      const admin = !!data;
      setIsAdmin(admin);
      if (!admin) navigate("/");
    })();
  }, [user, profileLoading, navigate]);

  useEffect(() => {
    if (!isAdmin) return;
    (async () => {
      setLoading(true);
      const [p, f] = await Promise.all([
        supabase.from("purchases").select("*").order("created_at", { ascending: false }).limit(500),
        supabase.from("payment_failures").select("*").order("created_at", { ascending: false }).limit(500),
      ]);
      if (p.data) setPurchases(p.data as Purchase[]);
      if (f.data) setFailures(f.data as Failure[]);
      setLoading(false);
    })();
  }, [isAdmin]);

  const filtered = useMemo(() => purchases.filter(p => {
    if (currency !== "all" && p.currency !== currency) return false;
    if (category !== "all" && p.category !== category) return false;
    if (status !== "all" && p.status !== status) return false;
    if (search && !`${p.user_email} ${p.plan_name} ${p.price_id}`.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  }), [purchases, search, currency, category, status]);

  const stats = useMemo(() => {
    const active = filtered.filter(p => p.status === "active");
    const subs = active.filter(p => p.billing_mode === "subscription");
    const mrr = subs.reduce((sum, p) => sum + (p.amount_cents || 0), 0) / 100;
    const upcoming = filtered.filter(p => {
      if (!p.period_end) return false;
      const ms = new Date(p.period_end).getTime() - Date.now();
      return ms > 0 && ms < 30 * 24 * 3600 * 1000;
    });
    return { activeCount: active.length, subCount: subs.length, mrr, upcoming: upcoming.length };
  }, [filtered]);

  const recentFailures = useMemo(() => failures.filter(f => {
    if (currency !== "all" && f.currency !== currency) return false;
    if (search && !`${f.user_email || ""} ${f.failure_message || ""}`.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  }), [failures, search, currency]);

  const expiringSoon = useMemo(() => filtered
    .filter(p => p.period_end && new Date(p.period_end).getTime() - Date.now() < 30 * 24 * 3600 * 1000 && p.status === "active")
    .sort((a, b) => new Date(a.period_end!).getTime() - new Date(b.period_end!).getTime()), [filtered]);

  if (profileLoading || isAdmin === null || !isAdmin) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin" /></div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main id="main-content">
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-7xl">
          <h1 className="text-4xl font-bold text-foreground mb-2">Payments Monitoring</h1>
          <p className="text-muted-foreground mb-4">Active subscriptions, expirations, and failed payments across all currencies and plans.</p>
          <div className="flex flex-wrap gap-2 mb-8">
            <Button size="sm" variant="outline" onClick={() => navigate("/admin/catalog-health")}>Catalog Health →</Button>
            <Button size="sm" variant="outline" onClick={() => navigate("/admin/email-log")}>Email Delivery Log →</Button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <StatCard icon={<Activity className="w-5 h-5" />} label="Active" value={String(stats.activeCount)} />
            <StatCard icon={<TrendingUp className="w-5 h-5" />} label="Subscriptions" value={String(stats.subCount)} />
            <StatCard icon={<TrendingUp className="w-5 h-5" />} label="MRR" value={`€${stats.mrr.toFixed(0)}`} />
            <StatCard icon={<CalendarClock className="w-5 h-5" />} label="Expiring (30d)" value={String(stats.upcoming)} />
          </div>

          <Card className="mb-6">
            <CardContent className="p-4 grid grid-cols-1 md:grid-cols-4 gap-3">
              <Input placeholder="Search email, plan, price ID…" value={search} onChange={e => setSearch(e.target.value)} />
              <Select value={currency} onValueChange={setCurrency}>
                <SelectTrigger><SelectValue placeholder="Currency" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All currencies</SelectItem>
                  <SelectItem value="eur">EUR</SelectItem>
                  <SelectItem value="gbp">GBP</SelectItem>
                  <SelectItem value="usd">USD</SelectItem>
                  <SelectItem value="pln">PLN</SelectItem>
                </SelectContent>
              </Select>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger><SelectValue placeholder="Category" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All categories</SelectItem>
                  <SelectItem value="fitness">Fitness Enthusiast</SelectItem>
                  <SelectItem value="elite">Elite Athletes</SelectItem>
                  <SelectItem value="football">Football Training</SelectItem>
                  <SelectItem value="premium">Premium Elite</SelectItem>
                  <SelectItem value="service">Individual Service</SelectItem>
                </SelectContent>
              </Select>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger><SelectValue placeholder="Status" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All statuses</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="past_due">Past due</SelectItem>
                  <SelectItem value="canceled">Canceled</SelectItem>
                  <SelectItem value="refunded">Refunded</SelectItem>
                  <SelectItem value="expired">Expired</SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          <Tabs defaultValue="purchases">
            <TabsList>
              <TabsTrigger value="purchases">Purchases ({filtered.length})</TabsTrigger>
              <TabsTrigger value="expiring">Expiring soon ({expiringSoon.length})</TabsTrigger>
              <TabsTrigger value="failures">Failed payments ({recentFailures.length})</TabsTrigger>
              <TabsTrigger value="replay">Webhook replay</TabsTrigger>
            </TabsList>

            <TabsContent value="purchases">
              <Card><CardContent className="p-0">
                {loading ? <div className="p-8 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></div> : (
                <Table>
                  <TableHeader><TableRow>
                    <TableHead>Created</TableHead><TableHead>Customer</TableHead><TableHead>Plan</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Mode</TableHead><TableHead>Amount</TableHead><TableHead>Status</TableHead><TableHead>Period end</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>
                    {filtered.slice(0, 100).map(p => (
                      <TableRow key={p.id}>
                        <TableCell className="text-xs">{format(new Date(p.created_at), "PP")}</TableCell>
                        <TableCell className="text-xs">{p.user_email}</TableCell>
                        <TableCell className="text-xs">{p.plan_name || `${p.category} ${p.pack_type} ${p.duration}`}</TableCell>
                        <TableCell className="text-xs"><Badge variant="outline">{renderLocation(p)}</Badge></TableCell>
                        <TableCell><Badge variant={p.billing_mode === "subscription" ? "default" : "secondary"}>{p.billing_mode}</Badge></TableCell>
                        <TableCell>{fmtMoney(p.amount_cents, p.currency)}{p.months_count ? `/mo×${p.months_count}` : ""}</TableCell>
                        <TableCell><StatusBadge status={p.status} /></TableCell>
                        <TableCell className="text-xs">{p.period_end ? format(new Date(p.period_end), "PP") : "—"}</TableCell>
                      </TableRow>
                    ))}
                    {filtered.length === 0 && <TableRow><TableCell colSpan={8} className="text-center text-muted-foreground py-8">No purchases match filters.</TableCell></TableRow>}
                  </TableBody>
                </Table>
                )}
              </CardContent></Card>
            </TabsContent>

            <TabsContent value="expiring">
              <Card><CardContent className="p-0">
                <Table>
                  <TableHeader><TableRow>
                    <TableHead>Expires</TableHead><TableHead>Customer</TableHead><TableHead>Plan</TableHead><TableHead>Status</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>
                    {expiringSoon.slice(0, 100).map(p => (
                      <TableRow key={p.id}>
                        <TableCell className="text-xs font-semibold">{format(new Date(p.period_end!), "PPP")}</TableCell>
                        <TableCell className="text-xs">{p.user_email}</TableCell>
                        <TableCell className="text-xs">{p.plan_name || `${p.category} ${p.pack_type} ${p.duration}`}</TableCell>
                        <TableCell><StatusBadge status={p.status} /></TableCell>
                      </TableRow>
                    ))}
                    {expiringSoon.length === 0 && <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground py-8">No expirations in the next 30 days.</TableCell></TableRow>}
                  </TableBody>
                </Table>
              </CardContent></Card>
            </TabsContent>

            <TabsContent value="failures">
              <Card><CardContent className="p-0">
                <Table>
                  <TableHeader><TableRow>
                    <TableHead>When</TableHead><TableHead>Customer</TableHead><TableHead>Amount</TableHead>
                    <TableHead>Reason</TableHead><TableHead>Retry on</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>
                    {recentFailures.slice(0, 100).map(f => (
                      <TableRow key={f.id}>
                        <TableCell className="text-xs">{format(new Date(f.created_at), "PPp")}</TableCell>
                        <TableCell className="text-xs">{f.user_email || "—"}</TableCell>
                        <TableCell>{fmtMoney(f.amount_cents, f.currency)}</TableCell>
                        <TableCell className="text-xs flex items-center gap-2">
                          <AlertTriangle className="w-3 h-3 text-destructive" />
                          {f.decline_code || f.failure_message || "unknown"}
                        </TableCell>
                        <TableCell className="text-xs">{f.next_payment_attempt ? format(new Date(f.next_payment_attempt), "PPp") : "—"}</TableCell>
                      </TableRow>
                    ))}
                    {recentFailures.length === 0 && <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">No failed payments. 🎉</TableCell></TableRow>}
                  </TableBody>
                </Table>
              </CardContent></Card>
            </TabsContent>

            <TabsContent value="replay">
              <WebhookReplayPanel />
            </TabsContent>
          </Tabs>
        </div>
      </div>
      </main>
      <Footer />
    </div>
  );
};

const StatCard = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) => (
  <Card><CardHeader className="pb-2"><CardTitle className="text-sm font-normal text-muted-foreground flex items-center gap-2">{icon}{label}</CardTitle></CardHeader>
    <CardContent><div className="text-3xl font-bold text-foreground">{value}</div></CardContent></Card>
);

const StatusBadge = ({ status }: { status: string }) => {
  const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
    active: "default", past_due: "destructive", canceled: "outline", refunded: "secondary", expired: "outline",
  };
  return <Badge variant={variants[status] || "outline"}>{status}</Badge>;
};

type ReplayLogRow = {
  id: string;
  stripe_event_id: string;
  event_type: string | null;
  forced: boolean;
  result: string;
  notes: string | null;
  created_at: string;
};

const WebhookReplayPanel = () => {
  const [eventId, setEventId] = useState("");
  const [force, setForce] = useState(false);
  const [running, setRunning] = useState(false);
  const [lastResult, setLastResult] = useState<{ ok: boolean; status: number; eventType: string; response: string } | null>(null);
  const [history, setHistory] = useState<ReplayLogRow[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  const loadHistory = async () => {
    setLoadingHistory(true);
    const { data } = await supabase
      .from("webhook_replay_log")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);
    if (data) setHistory(data as ReplayLogRow[]);
    setLoadingHistory(false);
  };

  useEffect(() => { loadHistory(); }, []);

  const replay = async () => {
    const id = eventId.trim();
    if (!id.startsWith("evt_")) {
      toast.error("Event ID must start with evt_");
      return;
    }
    setRunning(true);
    setLastResult(null);
    try {
      const { data, error } = await supabase.functions.invoke("stripe-webhook-replay", {
        body: { eventId: id, force },
      });
      if (error) throw error;
      setLastResult(data as { ok: boolean; status: number; eventType: string; response: string });
      if (data?.ok) {
        toast.success(`Replayed ${data.eventType} successfully`);
      } else {
        toast.error(`Replay returned status ${data?.status}`);
      }
      await loadHistory();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Replay failed");
    } finally {
      setRunning(false);
    }
  };

  return (
    <Card>
      <CardContent className="p-6 space-y-6">
        <div>
          <h3 className="text-lg font-semibold text-foreground mb-2">Replay a Stripe webhook event</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Fetches an event from Stripe by its ID and re-runs the production webhook handler against it — no real
            charge is created. Idempotent by default (a previously-processed event is a no-op). Enable <em>Force</em> to
            clear the idempotency record first and verify entitlements actually re-apply.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-[1fr,auto,auto] gap-3 items-end">
            <div>
              <Label htmlFor="evt">Stripe event ID</Label>
              <Input
                id="evt"
                placeholder="evt_1Nq…"
                value={eventId}
                onChange={(e) => setEventId(e.target.value)}
                className="font-mono"
              />
            </div>
            <label className="flex items-center gap-2 text-sm pb-2">
              <Checkbox checked={force} onCheckedChange={(v) => setForce(v === true)} />
              Force (bypass idempotency)
            </label>
            <Button onClick={replay} disabled={running || !eventId.trim()} className="shadow-accent-glow">
              {running ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Play className="mr-2 h-4 w-4" />}
              Replay
            </Button>
          </div>
        </div>

        {lastResult && (
          <Card className={lastResult.ok ? "border-green-500/40 bg-green-500/5" : "border-destructive/40 bg-destructive/5"}>
            <CardContent className="p-4 text-sm space-y-1">
              <p><strong>Result:</strong> HTTP {lastResult.status} — {lastResult.eventType}</p>
              <pre className="text-xs whitespace-pre-wrap break-all bg-muted/40 p-2 rounded max-h-40 overflow-auto">{lastResult.response}</pre>
            </CardContent>
          </Card>
        )}

        <div>
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-semibold text-foreground">Recent replays</h4>
            <Button onClick={loadHistory} variant="ghost" size="sm">
              <RefreshCw className="w-3 h-3 mr-1" /> Refresh
            </Button>
          </div>
          {loadingHistory ? (
            <div className="p-4 text-center"><Loader2 className="w-5 h-5 animate-spin mx-auto" /></div>
          ) : history.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">No replays yet.</p>
          ) : (
            <Table>
              <TableHeader><TableRow>
                <TableHead>When</TableHead><TableHead>Event</TableHead><TableHead>Type</TableHead>
                <TableHead>Forced</TableHead><TableHead>Result</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {history.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="text-xs">{format(new Date(r.created_at), "PPp")}</TableCell>
                    <TableCell className="text-xs font-mono">{r.stripe_event_id}</TableCell>
                    <TableCell className="text-xs">{r.event_type || "—"}</TableCell>
                    <TableCell>{r.forced ? <Badge variant="destructive">forced</Badge> : <Badge variant="outline">no</Badge>}</TableCell>
                    <TableCell>
                      <Badge variant={r.result === "success" ? "default" : "destructive"}>{r.result}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default AdminPayments;

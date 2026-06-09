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
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-7xl">
          <h1 className="text-4xl font-bold text-foreground mb-2">Payments Monitoring</h1>
          <p className="text-muted-foreground mb-8">Active subscriptions, expirations, and failed payments across all currencies and plans.</p>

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
                    <TableHead>Mode</TableHead><TableHead>Amount</TableHead><TableHead>Status</TableHead><TableHead>Period end</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>
                    {filtered.slice(0, 100).map(p => (
                      <TableRow key={p.id}>
                        <TableCell className="text-xs">{format(new Date(p.created_at), "PP")}</TableCell>
                        <TableCell className="text-xs">{p.user_email}</TableCell>
                        <TableCell className="text-xs">{p.plan_name || `${p.category} ${p.pack_type} ${p.duration}`}</TableCell>
                        <TableCell><Badge variant={p.billing_mode === "subscription" ? "default" : "secondary"}>{p.billing_mode}</Badge></TableCell>
                        <TableCell>{fmtMoney(p.amount_cents, p.currency)}{p.months_count ? `/mo×${p.months_count}` : ""}</TableCell>
                        <TableCell><StatusBadge status={p.status} /></TableCell>
                        <TableCell className="text-xs">{p.period_end ? format(new Date(p.period_end), "PP") : "—"}</TableCell>
                      </TableRow>
                    ))}
                    {filtered.length === 0 && <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-8">No purchases match filters.</TableCell></TableRow>}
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

export default AdminPayments;

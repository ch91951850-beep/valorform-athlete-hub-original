import { useEffect, useState } from "react";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { supabase } from "@/integrations/supabase/client";
import { useUserProfile } from "@/hooks/useUserProfile";
import { Shield, Loader2 } from "lucide-react";
import { format, parseISO } from "date-fns";
import { toast } from "sonner";

type Severity = "info" | "warn" | "high" | "critical";

interface SecurityEventRow {
  id: string;
  event_type: string;
  severity: Severity;
  source: string;
  user_id: string | null;
  ip_hash: string | null;
  user_agent: string | null;
  details: Record<string, unknown>;
  created_at: string;
}

const severityVariant: Record<Severity, "default" | "secondary" | "destructive" | "outline"> = {
  info: "secondary",
  warn: "outline",
  high: "destructive",
  critical: "destructive",
};

const AdminSecurityEvents = () => {
  const { user, loading: profileLoading } = useUserProfile();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [rows, setRows] = useState<SecurityEventRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [severity, setSeverity] = useState<string>("all");
  const [search, setSearch] = useState("");

  // Admin gate — same pattern as AdminDashboard.
  useEffect(() => {
    if (profileLoading) return;
    if (!user) { setIsAdmin(false); return; }
    (async () => {
      const { data } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .eq("role", "admin")
        .maybeSingle();
      setIsAdmin(!!data);
    })();
  }, [user, profileLoading]);

  useEffect(() => {
    if (!isAdmin) { setLoading(false); return; }
    const load = async () => {
      setLoading(true);
      let q = supabase
        .from("security_events")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(500);
      if (severity !== "all") q = q.eq("severity", severity);
      const { data, error } = await q;
      if (error) {
        toast.error("Failed to load security events: " + error.message);
        setRows([]);
      } else {
        setRows((data ?? []) as SecurityEventRow[]);
      }
      setLoading(false);
    };
    load();
  }, [isAdmin, severity]);

  const filtered = rows.filter((r) => {
    if (!search.trim()) return true;
    const s = search.toLowerCase();
    return (
      r.event_type.toLowerCase().includes(s) ||
      r.source.toLowerCase().includes(s) ||
      JSON.stringify(r.details).toLowerCase().includes(s)
    );
  });

  if (profileLoading || isAdmin === null) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <main id="main-content">
        <div className="pt-32 pb-20 px-4 text-center">
          <h1 className="text-3xl font-bold text-foreground">Admin access required</h1>
        </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main id="main-content">
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-7xl">
          <div className="flex items-center gap-3 mb-8">
            <Shield className="h-8 w-8 text-primary" />
            <h1 className="text-4xl md:text-5xl font-bold text-foreground">Security events</h1>
          </div>

          <Card className="bg-card border-border mb-6">
            <CardHeader>
              <CardTitle className="text-foreground">Filters</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-4 items-end">
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground">Severity</label>
                <Select value={severity} onValueChange={setSeverity}>
                  <SelectTrigger className="w-40 bg-background"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="info">Info</SelectItem>
                    <SelectItem value="warn">Warn</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1 flex-1 min-w-[200px]">
                <label className="text-xs text-muted-foreground">Search (event / source / details)</label>
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="e.g. auth_failure, create-payment, captcha"
                  className="bg-background"
                />
              </div>
              <Button variant="outline" onClick={() => { setSeverity("all"); setSearch(""); }}>
                Reset
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground">
                Recent events ({filtered.length}{loading ? " — loading…" : ""})
              </CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Time</TableHead>
                    <TableHead>Severity</TableHead>
                    <TableHead>Event</TableHead>
                    <TableHead>Source</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead>Details</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="whitespace-nowrap text-xs">
                        {format(parseISO(r.created_at), "yyyy-MM-dd HH:mm:ss")}
                      </TableCell>
                      <TableCell>
                        <Badge variant={severityVariant[r.severity]}>{r.severity}</Badge>
                      </TableCell>
                      <TableCell className="font-mono text-xs">{r.event_type}</TableCell>
                      <TableCell className="text-xs">{r.source}</TableCell>
                      <TableCell className="font-mono text-[10px]">
                        {r.user_id ? r.user_id.slice(0, 8) + "…" : "—"}
                      </TableCell>
                      <TableCell className="max-w-md">
                        <pre className="text-[10px] whitespace-pre-wrap break-all text-muted-foreground">
                          {JSON.stringify(r.details, null, 0)}
                        </pre>
                      </TableCell>
                    </TableRow>
                  ))}
                  {!loading && filtered.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                        No security events match the current filters.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
      <ScrollToTop />
      </main>
      <Footer />
    </div>
  );
};

export default AdminSecurityEvents;

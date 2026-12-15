import { useEffect, useMemo, useState } from "react";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { getCatalogItems, type CatalogItem } from "@/lib/stripePrices";
import { Loader2, CheckCircle2, XCircle, ExternalLink } from "lucide-react";
import { toast } from "sonner";

const AdminCatalogHealth = () => {
  const { user, loading } = useUserProfile();
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [filter, setFilter] = useState("");
  const [testing, setTesting] = useState<string | null>(null);

  useEffect(() => {
    if (loading) return;
    if (!user) return navigate("/login");
    supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .maybeSingle()
      .then(({ data }) => {
        const ok = !!data;
        setIsAdmin(ok);
        if (!ok) navigate("/");
      });
  }, [user, loading, navigate]);

  const items = useMemo(() => getCatalogItems(), []);
  const filtered = useMemo(
    () =>
      items.filter((i) => !filter || `${i.label} ${i.id} ${i.priceId}`.toLowerCase().includes(filter.toLowerCase())),
    [items, filter],
  );

  const grouped = useMemo(() => {
    const m: Record<string, CatalogItem[]> = {};
    for (const it of filtered) (m[it.group] ||= []).push(it);
    return m;
  }, [filtered]);

  const stats = useMemo(
    () => ({
      total: items.length,
      valid: items.filter((i) => i.priceId.startsWith("price_")).length,
      broken: items.filter((i) => !i.priceId || !i.priceId.startsWith("price_")).length,
    }),
    [items],
  );

  const runTest = async (item: CatalogItem) => {
    setTesting(item.id);
    try {
      const { data, error } = await supabase.functions.invoke("create-payment", {
        body: {
          items: [
            {
              priceId: item.priceId,
              mode: item.mode,
              monthsCount: item.monthsCount,
              quantity: 1,
              name: item.label,
              category: item.category,
              packType: item.packType,
              duration: item.duration,
            },
          ],
          customerEmail: "emailcheck@valorform.com",
          clientIdempotencyKey: `catalog-test-${item.id}-${Date.now()}`,
        },
      });
      if (error) throw error;
      const urls: string[] = data?.urls?.map((u: { url: string }) => u.url) ?? (data?.url ? [data.url] : []);
      if (!urls.length) throw new Error("No checkout URL returned");
      window.open(urls[0], "_blank");
      toast.success(`Stripe checkout opened for ${item.label}`);
    } catch (e) {
      toast.error(`Test failed: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setTesting(null);
    }
  };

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
          <h1 className="text-4xl font-bold text-foreground mb-2">Catalog Health</h1>
          <p className="text-muted-foreground mb-6">
            Every purchasable item, its Stripe Price ID, and a one-click checkout test.
          </p>

          <div className="grid grid-cols-3 gap-4 mb-6">
            <Card>
              <CardContent className="p-4">
                <div className="text-sm text-muted-foreground">Total items</div>
                <div className="text-2xl font-bold text-foreground">{stats.total}</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-sm text-muted-foreground">Purchasable</div>
                <div className="text-2xl font-bold text-green-500">{stats.valid}</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-sm text-muted-foreground">Broken</div>
                <div className="text-2xl font-bold text-destructive">{stats.broken}</div>
              </CardContent>
            </Card>
          </div>

          <Input
            placeholder="Filter by label, ID or price…"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="max-w-md mb-6"
          />

          {Object.entries(grouped).map(([group, list]) => (
            <Card key={group} className="mb-6 bg-card border-border">
              <CardContent className="p-0">
                <div className="px-4 py-3 border-b border-border font-semibold text-foreground">
                  {group} ({list.length})
                </div>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Label</TableHead>
                      <TableHead>Internal ID</TableHead>
                      <TableHead>Stripe Price ID</TableHead>
                      <TableHead>Mode</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Test</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {list.map((it) => {
                      const ok = it.priceId.startsWith("price_");
                      return (
                        <TableRow key={it.id}>
                          <TableCell className="font-medium text-foreground">{it.label}</TableCell>
                          <TableCell className="font-mono text-xs text-muted-foreground">{it.id}</TableCell>
                          <TableCell className="font-mono text-xs">{it.priceId || "—"}</TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {it.mode}
                              {it.monthsCount ? ` ×${it.monthsCount}` : ""}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {ok ? (
                              <Badge className="bg-green-500/10 text-green-600 border-green-500/30">
                                <CheckCircle2 className="w-3 h-3 mr-1" />
                                Purchasable
                              </Badge>
                            ) : (
                              <Badge variant="destructive">
                                <XCircle className="w-3 h-3 mr-1" />
                                Broken
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              size="sm"
                              variant="ghost"
                              disabled={!ok || testing === it.id}
                              onClick={() => runTest(it)}
                            >
                              {testing === it.id ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <>
                                  <ExternalLink className="w-3 h-3 mr-1" />
                                  Open Stripe
                                </>
                              )}
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
      </main>
      <Footer />
    </div>
  );
};

export default AdminCatalogHealth;

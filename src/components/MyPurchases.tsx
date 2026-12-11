import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Receipt, Download, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useUserProfile } from "@/hooks/useUserProfile";
import { ResendReceiptButton } from "@/components/ResendReceiptButton";
import { useToast } from "@/hooks/use-toast";
import { asPdfBlob, deliverFile } from "@/lib/downloadFile";

type Purchase = {
  id: string;
  display_id: string | null;
  plan_name: string | null;
  amount_cents: number;
  currency: string;
  created_at: string;
  billing_mode: string | null;
  period_end: string | null;
};

const fmt = (cents: number, currency: string) => {
  try { return new Intl.NumberFormat("en-GB", { style: "currency", currency: currency.toUpperCase() }).format(cents / 100); }
  catch { return `${(cents / 100).toFixed(2)} ${currency}`; }
};

export const MyPurchases = () => {
  const { user } = useUserProfile();
  const { toast } = useToast();
  const [rows, setRows] = useState<Purchase[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    if (!user?.email) return;
    supabase.from("purchases")
      .select("id, display_id, plan_name, amount_cents, currency, created_at, billing_mode, period_end")
      .eq("user_email", user.email.toLowerCase())
      .order("created_at", { ascending: false })
      .limit(20)
      .then(({ data }) => setRows((data as Purchase[]) || []));
  }, [user?.email]);

  const downloadReceipt = async (id: string) => {
    setBusyId(id);
    try {
      const { data, error } = await supabase.functions.invoke("generate-receipt-pdf", {
        body: { purchase_id: id },
      });
      if (error) throw error;
      const row = rows.find((r) => r.id === id);
      await deliverFile(asPdfBlob(data), `Receipt-${row?.display_id || id.slice(0, 6).toUpperCase()}.pdf`);
    } catch (e) {
      toast({
        title: "Couldn't generate receipt",
        description: e instanceof Error ? e.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Card className="bg-card border-border md:col-span-2">
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Receipt className="h-5 w-5 text-primary" /> My orders</CardTitle>
      </CardHeader>
      <CardContent>
        {rows.length === 0 ? (
          <p className="text-muted-foreground text-sm">No purchases yet.</p>
        ) : (
          <div className="space-y-4">
            {rows.map(p => (
              <div key={p.id} className="p-4 bg-background border border-border rounded-lg">
                <div className="flex justify-between items-start gap-4 flex-wrap mb-3">
                  <div className="space-y-1">
                    <p className="font-semibold">{p.plan_name || "Purchase"}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(p.created_at).toLocaleDateString()} • {p.billing_mode === "subscription" ? "Subscription" : "One-time"}
                      {p.period_end ? ` • Renews/expires ${new Date(p.period_end).toLocaleDateString()}` : ""}
                    </p>
                    {p.display_id && (
                      <Badge variant="secondary" className="font-mono text-xs">#{p.display_id}</Badge>
                    )}
                  </div>
                  <p className="text-primary font-bold">{fmt(p.amount_cents, p.currency)}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => downloadReceipt(p.id)}
                    disabled={busyId === p.id}
                  >
                    {busyId === p.id ? (
                      <><Loader2 className="mr-2 h-3 w-3 animate-spin" /> Preparing…</>
                    ) : (
                      <><Download className="mr-2 h-3 w-3" /> Download receipt</>
                    )}
                  </Button>
                  <ResendReceiptButton purchaseId={p.id} />
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

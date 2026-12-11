import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download, Receipt, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useToast } from "@/hooks/use-toast";
import { asPdfBlob, deliverFile } from "@/lib/downloadFile";

type LastPurchase = {
  id: string;
  display_id: string | null;
  plan_name: string | null;
  amount_cents: number;
  currency: string;
  created_at: string;
};

const fmt = (cents: number, currency: string) => {
  try { return new Intl.NumberFormat("en-GB", { style: "currency", currency: currency.toUpperCase() }).format(cents / 100); }
  catch { return `${(cents / 100).toFixed(2)} ${currency}`; }
};

export const LastPurchaseReceipt = () => {
  const { user } = useUserProfile();
  const { toast } = useToast();
  const [purchase, setPurchase] = useState<LastPurchase | null>(null);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (!user?.email) return;
    supabase.from("purchases")
      .select("id, display_id, plan_name, amount_cents, currency, created_at")
      .eq("user_email", user.email.toLowerCase())
      .in("status", ["active", "past_due"])
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle()
      .then(({ data }) => setPurchase(data as LastPurchase | null));
  }, [user?.email]);

  const download = async () => {
    if (!purchase) return;
    setDownloading(true);
    try {
      const { data, error } = await supabase.functions.invoke("generate-receipt-pdf", {
        body: { purchase_id: purchase.id },
      });
      if (error) throw error;
      await deliverFile(asPdfBlob(data), `Receipt-${purchase.display_id || purchase.id.slice(0, 6).toUpperCase()}.pdf`);
    } catch (e) {
      toast({
        title: "Couldn't generate receipt",
        description: e instanceof Error ? e.message : "Please try again in a moment.",
        variant: "destructive",
      });
    } finally {
      setDownloading(false);
    }
  };

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-foreground">
          <Receipt className="h-5 w-5 text-primary" />
          Last purchase receipt
        </CardTitle>
      </CardHeader>
      <CardContent>
        {!purchase ? (
          <p className="text-sm text-muted-foreground">No purchases yet — your most recent receipt will appear here.</p>
        ) : (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div className="space-y-1">
                <p className="font-semibold text-foreground">{purchase.plan_name || "Purchase"}</p>
                <p className="text-xs text-muted-foreground">
                  {new Date(purchase.created_at).toLocaleString()}
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <span className="text-xs text-muted-foreground">Purchase ID</span>
                  <Badge variant="secondary" className="font-mono">
                    #{purchase.display_id || purchase.id.slice(0, 6)}
                  </Badge>
                </div>
              </div>
              <p className="text-primary font-bold text-lg">{fmt(purchase.amount_cents, purchase.currency)}</p>
            </div>
            <Button onClick={download} disabled={downloading} className="w-full">
              {downloading ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Preparing receipt…</>
              ) : (
                <><Download className="mr-2 h-4 w-4" /> Download receipt (PDF)</>
              )}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Receipt } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useUserProfile } from "@/hooks/useUserProfile";
import { ResendReceiptButton } from "@/components/ResendReceiptButton";

type Purchase = {
  id: string;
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
  const [rows, setRows] = useState<Purchase[]>([]);
  useEffect(() => {
    if (!user?.email) return;
    supabase.from("purchases")
      .select("id, plan_name, amount_cents, currency, created_at, billing_mode, period_end")
      .eq("user_email", user.email.toLowerCase())
      .order("created_at", { ascending: false })
      .limit(20)
      .then(({ data }) => setRows((data as Purchase[]) || []));
  }, [user?.email]);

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
                  <div>
                    <p className="font-semibold">{p.plan_name || "Purchase"}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(p.created_at).toLocaleDateString()} • {p.billing_mode === "subscription" ? "Subscription" : "One-time"}
                      {p.period_end ? ` • Renews/expires ${new Date(p.period_end).toLocaleDateString()}` : ""}
                    </p>
                  </div>
                  <p className="text-primary font-bold">{fmt(p.amount_cents, p.currency)}</p>
                </div>
                <ResendReceiptButton purchaseId={p.id} />
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

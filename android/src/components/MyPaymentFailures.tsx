import { PaymentLinkNotice } from "@/components/PaymentLinkNotice";
import { isFramed } from "@/lib/paymentRedirect";
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, RefreshCw, CreditCard, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useUserProfile } from "@/hooks/useUserProfile";
import { toast } from "sonner";

type Failure = {
  id: string;
  amount_cents: number | null;
  currency: string | null;
  failure_message: string | null;
  decline_code: string | null;
  failure_code: string | null;
  next_payment_attempt: string | null;
  stripe_subscription_id: string | null;
  created_at: string;
};

const fmt = (cents: number | null, currency: string | null) => {
  if (cents == null) return "—";
  try {
    return new Intl.NumberFormat("en-GB", { style: "currency", currency: (currency || "eur").toUpperCase() })
      .format(cents / 100);
  } catch { return `${(cents / 100).toFixed(2)} ${currency || "EUR"}`; }
};

export const MyPaymentFailures = () => {
  const { user } = useUserProfile();
  const [rows, setRows] = useState<Failure[]>([]);
  const [loading, setLoading] = useState(true);
  const [retrying, setRetrying] = useState<string | null>(null);
  const [openingPortal, setOpeningPortal] = useState(false);
  const [portalLink, setPortalLink] = useState("");

  useEffect(() => {
    if (!user?.email) return;
    // RLS allows admins; for end users we filter by email server-side via service_role only,
    // so a customer self-view needs an authorised endpoint or a customer-scoped policy.
    // Workaround: fetch via supabase only for the rows admins would see; otherwise empty.
    // To keep this customer-facing without widening RLS, we use a small RPC-like edge call.
    supabase.functions.invoke("list-my-payment-failures").then(({ data, error }) => {
      if (error) {
        console.error(error);
        setRows([]);
      } else {
        setRows((data?.failures as Failure[]) || []);
      }
      setLoading(false);
    });
  }, [user?.email]);

  const openPortal = async (flow: "manage" | "switch_subscription", subscriptionId?: string) => {
    setOpeningPortal(true);
    try {
      const { data, error } = await supabase.functions.invoke("customer-portal", {
        body: { flow, subscriptionId, returnUrl: `${window.location.origin}/dashboard` },
      });
      if (error) throw error;
      // Inside a frame the billing page cannot load; offer a link to tap.
      if (data?.url && isFramed()) setPortalLink(data.url);
      else if (data?.url) window.location.href = data.url;
      else throw new Error("No portal URL returned");
    } catch (e) {
      console.error(e);
      toast.error(e instanceof Error ? e.message : "Could not open billing portal");
    } finally {
      setOpeningPortal(false);
    }
  };

  const retry = async (f: Failure) => {
    setRetrying(f.id);
    try {
      // The cleanest way to retry a failed subscription invoice is to update the
      // payment method via Stripe's hosted portal — Stripe will then auto-retry
      // the open invoice with the new card.
      await openPortal("manage");
    } finally {
      setRetrying(null);
    }
  };

  if (loading) {
    return (
      <Card className="bg-card border-border md:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-foreground">
            <AlertTriangle className="h-5 w-5 text-primary" /> Payment issues
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-card border-border md:col-span-2">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-foreground">
          <AlertTriangle className="h-5 w-5 text-primary" /> Payment issues
        </CardTitle>
      </CardHeader>
      <CardContent>
        <PaymentLinkNotice url={portalLink} kind="billing" />
        {rows.length === 0 ? (
          <div className="text-sm text-muted-foreground space-y-3">
            <p>No failed charges on your account. You're all set.</p>
            <Button variant="outline" size="sm" onClick={() => openPortal("manage")} disabled={openingPortal}>
              <CreditCard className="mr-2 h-4 w-4" />
              Manage billing & payment methods
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              A charge on your account didn't go through. Update your payment method and Stripe will retry automatically.
            </p>
            {rows.map((f) => (
              <div key={f.id} className="p-4 bg-background border border-destructive/40 rounded-lg space-y-3">
                <div className="flex flex-wrap justify-between items-start gap-3">
                  <div>
                    <p className="font-semibold text-foreground">
                      {fmt(f.amount_cents, f.currency)} — declined
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(f.created_at).toLocaleString()}
                      {f.next_payment_attempt
                        ? ` · Stripe will retry ${new Date(f.next_payment_attempt).toLocaleDateString()}`
                        : ""}
                    </p>
                    {f.failure_message ? (
                      <p className="text-sm text-destructive mt-2">{f.failure_message}</p>
                    ) : null}
                  </div>
                  {f.decline_code || f.failure_code ? (
                    <Badge variant="outline" className="text-xs font-mono">
                      {f.decline_code || f.failure_code}
                    </Badge>
                  ) : null}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" onClick={() => retry(f)} disabled={retrying === f.id || openingPortal}>
                    {retrying === f.id || openingPortal
                      ? <Loader2 className="mr-2 h-3 w-3 animate-spin" />
                      : <RefreshCw className="mr-2 h-3 w-3" />}
                    Update card & retry
                  </Button>
                  {f.stripe_subscription_id ? (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => openPortal("switch_subscription", f.stripe_subscription_id!)}
                      disabled={openingPortal}
                    >
                      Switch plan
                    </Button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

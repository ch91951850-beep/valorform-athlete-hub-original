import { PaymentLinkNotice } from "@/components/PaymentLinkNotice";
import { isFramed } from "@/lib/paymentRedirect";
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CreditCard, Repeat, Loader2, Settings2, AlertCircle, Info } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useUserProfile } from "@/hooks/useUserProfile";
import { toast } from "sonner";

type Sub = {
  id: string;
  plan_name: string | null;
  duration: string | null;
  months_count: number | null;
  stripe_subscription_id: string | null;
  period_end: string | null;
  status: string;
};

export const CustomerPortalButtons = () => {
  const { user } = useUserProfile();
  const [subs, setSubs] = useState<Sub[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [portalLink, setPortalLink] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!user?.id) return;
    supabase
      .from("purchases")
      .select("id, plan_name, duration, months_count, stripe_subscription_id, period_end, status")
      .eq("billing_mode", "subscription")
      .in("status", ["active", "past_due"])
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        const filtered = (data as Sub[] | null)?.filter(s => s.stripe_subscription_id) || [];
        // de-dupe by subscription id
        const seen = new Set<string>();
        const unique = filtered.filter(s => {
          if (!s.stripe_subscription_id || seen.has(s.stripe_subscription_id)) return false;
          seen.add(s.stripe_subscription_id);
          return true;
        });
        setSubs(unique);
      });
  }, [user?.id]);

  const open = async (flow: "manage" | "switch_subscription", subscriptionId?: string, key?: string) => {
    setBusy(key || flow);
    setErrorMsg(null);
    try {
      const { data, error } = await supabase.functions.invoke("customer-portal", {
        body: { flow, subscriptionId, returnUrl: `${window.location.origin}/dashboard` },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      if (data?.url && isFramed()) {
        // Inside a frame the billing page cannot load; offer a link to tap.
        setPortalLink(data.url);
      } else if (data?.url) {
        toast.success("Opening Stripe billing portal…");
        window.location.href = data.url;
      } else throw new Error("No portal URL returned");
    } catch (e) {
      console.error(e);
      const msg = e instanceof Error ? e.message : "Could not open billing portal";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setBusy(null);
    }
  };

  const isBusy = busy !== null;

  return (
    <Card className="bg-card border-border md:col-span-2">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-foreground">
          <Settings2 className="h-5 w-5 text-primary" /> Billing &amp; subscriptions
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {errorMsg && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Couldn't open billing portal</AlertTitle>
            <AlertDescription className="text-xs">{errorMsg}</AlertDescription>
          </Alert>
        )}
        <PaymentLinkNotice url={portalLink} kind="billing" />
        {isBusy && (
          <Alert>
            <Loader2 className="h-4 w-4 animate-spin" />
            <AlertTitle>Working…</AlertTitle>
            <AlertDescription className="text-xs">
              Contacting Stripe — you'll be redirected to the secure billing portal in a moment.
            </AlertDescription>
          </Alert>
        )}
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => open("manage")} disabled={isBusy}>
            {busy === "manage" ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CreditCard className="mr-2 h-4 w-4" />}
            Manage billing &amp; payment methods
          </Button>
        </div>
        <Alert className="bg-background">
          <Info className="h-4 w-4" />
          <AlertDescription className="text-xs">
            Opens Stripe's secure portal to update your card, download invoices, or cancel a subscription.
            <strong className="text-foreground"> Plan switches take effect at your next renewal</strong> — your
            current billing history and active period are preserved.
          </AlertDescription>
        </Alert>

        {subs.length > 0 && (
          <div className="pt-2 border-t border-border">
            <p className="text-sm font-semibold text-foreground mb-2">Switch plan (1, 2 or 3-month pack)</p>
            <div className="space-y-2">
              {subs.map(s => (
                <div key={s.id} className="flex flex-wrap justify-between items-center gap-2 p-3 bg-background rounded-md border border-border">
                  <div className="text-sm">
                    <p className="font-medium text-foreground">{s.plan_name || "Subscription"}</p>
                    <p className="text-xs text-muted-foreground">
                      {s.months_count ? `${s.months_count}-month pack` : s.duration || ""}
                      {s.period_end ? ` · Renews ${new Date(s.period_end).toLocaleDateString()}` : ""}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busy === `sw-${s.id}`}
                    onClick={() => open("switch_subscription", s.stripe_subscription_id!, `sw-${s.id}`)}
                  >
                    {busy === `sw-${s.id}` ? <Loader2 className="mr-2 h-3 w-3 animate-spin" /> : <Repeat className="mr-2 h-3 w-3" />}
                    Switch plan
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

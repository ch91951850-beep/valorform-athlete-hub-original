import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle, RefreshCcw, MessageSquare, Loader2, RotateCw } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useState, useEffect } from "react";
import { useCart, CartItem } from "@/contexts/CartContext";
import { supabase } from "@/integrations/supabase/client";
import { resolveCartPrice } from "@/lib/stripePrices";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { isFramed } from "@/lib/paymentRedirect";

const DECLINE_MESSAGES: Record<string, { title: string; body: string }> = {
  card_declined:           { title: "Card was declined",          body: "Your bank declined the charge. Please try a different card or contact your bank." },
  insufficient_funds:      { title: "Insufficient funds",         body: "Your card has insufficient funds. Try a different payment method." },
  expired_card:            { title: "Card has expired",           body: "The card you used is expired. Please use a current card." },
  incorrect_cvc:           { title: "Incorrect security code",    body: "The CVC you entered didn't match. Please double-check and try again." },
  authentication_required: { title: "Authentication required",    body: "Your bank requires extra verification. Try again and approve the prompt." },
  processing_error:        { title: "Temporary processing error", body: "Something went wrong on Stripe's side. Please retry in a moment." },
  canceled:                { title: "Checkout canceled",          body: "You closed the checkout window before completing payment." },
  create_failed:           { title: "Couldn't start checkout",    body: "We couldn't reach Stripe to start checkout. Please try again." },
};

type Snapshot = {
  items: CartItem[];
  stripeItems: Array<{
    priceId: string;
    mode?: "payment" | "subscription";
    monthsCount?: number;
    quantity: number;
    name?: string;
    category?: string;
    packType?: string;
    duration?: string;
  }>;
  email: string;
  // Sent again on retry so the second attempt is the same order as the first.
  customerName?: string;
  customerPhone?: string;
  inPersonLocation?: string;
  idempotencyKey: string;
  savedAt: number;
};

const SNAPSHOT_TTL_MS = 60 * 60 * 1000; // 1 hour

const PaymentFailed = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { items, addItem, clearCart } = useCart();
  const [retrying, setRetrying] = useState(false);
  const [payLink, setPayLink] = useState("");
  const { t } = useTranslation();
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const reason = params.get("reason") || "card_declined";
  const info = DECLINE_MESSAGES[reason] || DECLINE_MESSAGES.card_declined;
  const emailParam = params.get("email") || "";

  // Recover the last checkout snapshot — same cart, currency, and resolved Stripe prices.
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("valorform:lastCheckout");
      if (!raw) return;
      const snap: Snapshot = JSON.parse(raw);
      if (!snap?.savedAt || Date.now() - snap.savedAt > SNAPSHOT_TTL_MS) {
        sessionStorage.removeItem("valorform:lastCheckout");
        return;
      }
      setSnapshot(snap);
    } catch {/* ignore */}
  }, []);

  const restoreCartFromSnapshot = () => {
    if (!snapshot) return;
    clearCart();
    snapshot.items.forEach(it => addItem(it));
    toast.success("Your cart has been restored");
  };

  const retry = async () => {
    // Prefer the snapshot — it locks in the exact resolved priceId / mode / currency
    // so there is no re-pricing mismatch between attempts.
    const stripeItems = snapshot?.stripeItems ?? items.map(i => {
      const r = resolveCartPrice(i);
      return {
        priceId: r?.priceId || i.priceId || "",
        mode: r?.mode || i.mode || "payment" as const,
        monthsCount: r?.monthsCount,
        quantity: i.quantity,
        name: i.name,
        category: i.category,
        packType: i.packType,
        duration: i.duration,
      };
    });

    if (stripeItems.length === 0 || stripeItems.some(s => !s.priceId)) {
      navigate("/view-plans");
      return;
    }

    const email = snapshot?.email || emailParam;
    const idempotencyKey = snapshot?.idempotencyKey ?? `ck_${crypto.randomUUID()}`;

    setRetrying(true);
    try {
      const { data, error } = await supabase.functions.invoke("create-payment", {
        body: {
          items: stripeItems,
          customerEmail: email || undefined,
          customerName: snapshot?.customerName,
          customerPhone: snapshot?.customerPhone,
          inPersonLocation: snapshot?.inPersonLocation,
          clientIdempotencyKey: idempotencyKey,
        },
      });
      if (error) throw error;
      const urls: string[] = data?.urls?.map((u: { url: string }) => u.url) ?? (data?.url ? [data.url] : []);
      if (urls.length === 0) throw new Error("No checkout URL");
      // Inside a frame the payment page cannot load; offer a link to tap instead.
      if (isFramed()) { setPayLink(urls[0]); return; }
      window.location.assign(urls[0]);
      toast.success("Reopening Stripe checkout with the same cart…");
    } catch (e) {
      console.error(e);
      toast.error("Could not restart checkout. Please try again.");
    } finally {
      setRetrying(false);
    }
  };

  const canRetry = (snapshot && snapshot.stripeItems.length > 0) || items.length > 0;

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main id="main-content">
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-2xl text-center">
          <div className="mb-8 flex justify-center">
            <AlertCircle className="w-24 h-24 text-destructive" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-foreground">{info.title}</h1>
          <p className="text-lg text-muted-foreground mb-8">{info.body}</p>

          <Card className="bg-card border-border mb-6">
            <CardContent className="p-6 text-left text-sm text-muted-foreground space-y-2">
              <p><strong className="text-foreground">No charge was made.</strong> If your bank shows a pending hold, it will release within a few business days.</p>
              <p>If the problem persists, contact your card issuer or try a different payment method (we accept Card, Link, Google/Apple Pay).</p>
              <p>Reference: <code className="text-xs">{reason}</code></p>
            </CardContent>
          </Card>

          {snapshot && snapshot.items.length > 0 && (
            <Card className="bg-primary/5 border-primary/30 mb-6 text-left">
              <CardContent className="p-6">
                <p className="font-semibold text-foreground mb-2">We saved your last cart</p>
                <ul className="text-sm text-muted-foreground space-y-1 mb-3">
                  {snapshot.items.map((it, idx) => (
                    <li key={idx} className="flex justify-between">
                      <span>{it.name}{it.duration ? ` — ${it.duration}` : ""} × {it.quantity}</span>
                      <span className="text-primary font-semibold">{it.price}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-xs text-muted-foreground">
                  Retry uses the exact same Stripe price{snapshot.stripeItems.length > 1 ? "s" : ""} and currency — no re-pricing.
                </p>
                {items.length === 0 && (
                  <Button onClick={restoreCartFromSnapshot} variant="outline" size="sm" className="mt-3">
                    <RotateCw className="mr-2 h-3 w-3" /> Restore to cart
                  </Button>
                )}
              </CardContent>
            </Card>
          )}

          {payLink && (
            <div className="rounded-lg border border-primary/50 p-4 space-y-3 mb-6" role="status">
              <p className="font-semibold text-foreground">{t("checkout.openPaymentTitle")}</p>
              <p className="text-sm text-muted-foreground">{t("checkout.openPaymentDesc")}</p>
              <Button asChild className="w-full">
                <a href={payLink} target="_blank" rel="noopener noreferrer">{t("checkout.openPaymentButton")}</a>
              </Button>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button onClick={retry} size="lg" disabled={retrying || !canRetry} className="shadow-accent-glow">
              {retrying ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCcw className="mr-2 h-4 w-4" />}
              Retry payment
            </Button>
            <Button onClick={() => navigate("/checkout")} variant="outline" size="lg">
              Review cart
            </Button>
            <Button onClick={() => navigate("/#contact")} variant="ghost" size="lg">
              <MessageSquare className="mr-2 h-4 w-4" />
              Contact support
            </Button>
          </div>
        </div>
      </div>
      </main>
      <Footer />
    </div>
  );
};

export default PaymentFailed;

import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle, RefreshCcw, MessageSquare, Loader2 } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useState } from "react";
import { useCart } from "@/contexts/CartContext";
import { supabase } from "@/integrations/supabase/client";
import { resolvePlan } from "@/lib/stripePrices";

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

const PaymentFailed = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { items } = useCart();
  const [retrying, setRetrying] = useState(false);
  const reason = params.get("reason") || "card_declined";
  const info = DECLINE_MESSAGES[reason] || DECLINE_MESSAGES.card_declined;
  const email = params.get("email") || "";

  const retry = async () => {
    if (items.length === 0) {
      navigate("/view-plans");
      return;
    }
    setRetrying(true);
    try {
      const stripeItems = items.map(i => {
        const r = resolvePlan(i.category, i.packType || "", i.duration || "");
        return {
          priceId: r?.priceId || i.priceId,
          mode: r?.mode || i.mode || "payment",
          monthsCount: r?.monthsCount,
          quantity: i.quantity,
          name: i.name,
          category: i.category,
          packType: i.packType,
          duration: i.duration,
        };
      });
      const { data, error } = await supabase.functions.invoke("create-payment", {
        body: { items: stripeItems, customerEmail: email || undefined },
      });
      if (error) throw error;
      const urls: string[] = data?.urls?.map((u: { url: string }) => u.url) ?? (data?.url ? [data.url] : []);
      urls.forEach((url, idx) => setTimeout(() => window.open(url, "_blank"), idx * 300));
    } catch (e) {
      console.error(e);
    } finally {
      setRetrying(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-2xl text-center">
          <div className="mb-8 flex justify-center">
            <AlertCircle className="w-24 h-24 text-destructive" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-foreground">{info.title}</h1>
          <p className="text-lg text-muted-foreground mb-8">{info.body}</p>

          <Card className="bg-card border-border mb-8">
            <CardContent className="p-6 text-left text-sm text-muted-foreground space-y-2">
              <p><strong className="text-foreground">No charge was made.</strong> If your bank shows a pending hold, it will release within a few business days.</p>
              <p>If the problem persists, contact your card issuer or try a different payment method (we accept Card, Link, Google/Apple Pay).</p>
              <p>Reference: <code className="text-xs">{reason}</code></p>
            </CardContent>
          </Card>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button onClick={retry} size="lg" disabled={retrying || items.length === 0} className="shadow-accent-glow">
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
      <Footer />
    </div>
  );
};

export default PaymentFailed;

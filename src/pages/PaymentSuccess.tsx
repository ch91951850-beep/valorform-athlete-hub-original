import { clearCheckoutDetails } from "@/lib/paymentRedirect";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, Loader2, Download } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useEffect, useState, useRef, useCallback } from "react";
import { useCart } from "@/contexts/CartContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { ResendReceiptButton } from "@/components/ResendReceiptButton";

/** A line of the paid order, as confirmed by the payment provider. */
interface PaidItem { name: string; quantity: number; price: string }
interface PaidOrder { items: PaidItem[]; total: string; email: string }

const PaymentSuccess = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { clearCart } = useCart();
  const [emailSent, setEmailSent] = useState(false);
  const [sending, setSending] = useState(false);
  const emailSentRef = useRef(false);
  const [orderItems, setOrderItems] = useState<PaidItem[]>([]);
  const [orderTotal, setOrderTotal] = useState("");
  const [orderEmail, setOrderEmail] = useState("");

  const generateReceiptPDF = useCallback(() => {
    const receiptWindow = window.open('', '_blank');
    if (!receiptWindow) {
      toast.error("Please allow popups to download your receipt");
      return;
    }

    const date = new Date().toLocaleDateString('en-GB', {
      day: 'numeric', month: 'long', year: 'numeric'
    });

    // Order values are escaped before being written into the receipt document.
    const esc = (v: unknown) => String(v ?? '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

    const itemRows = orderItems.map(item => `
      <tr>
        <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">${esc(item.name)}</td>
        <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: center;">${esc(item.quantity)}</td>
        <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: right;">${esc(item.price)}</td>
      </tr>
    `).join('');

    const receiptHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Valorform - Receipt</title>
        <style>
          body { font-family: Arial, sans-serif; max-width: 700px; margin: 0 auto; padding: 40px; color: #333; }
          .header { text-align: center; margin-bottom: 40px; border-bottom: 3px solid #f97316; padding-bottom: 20px; }
          .header h1 { color: #f97316; margin: 0; font-size: 28px; }
          .header p { color: #666; margin: 5px 0 0; }
          .info { display: flex; justify-content: space-between; margin-bottom: 30px; }
          .info div { }
          .info label { font-size: 12px; color: #999; text-transform: uppercase; }
          .info p { margin: 4px 0 0; font-weight: 600; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
          th { background: #f9fafb; padding: 12px; text-align: left; font-weight: 600; border-bottom: 2px solid #e5e7eb; }
          th:nth-child(2) { text-align: center; }
          th:last-child { text-align: right; }
          .total { text-align: right; font-size: 20px; font-weight: bold; color: #f97316; margin-top: 10px; }
          .footer { text-align: center; margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e7eb; color: #999; font-size: 12px; }
          @media print { body { padding: 20px; } }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>VALORFORM</h1>
          <p>Built on Science. Driven by You</p>
        </div>
        <h2 style="text-align: center; margin-bottom: 30px;">Payment Receipt</h2>
        <div class="info">
          <div>
            <label>Date</label>
            <p>${date}</p>
          </div>
          <div>
            <label>Email</label>
            <p>${esc(orderEmail)}</p>
          </div>
          <div>
            <label>Status</label>
            <p style="color: #16a34a;">Paid ✓</p>
          </div>
        </div>
        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th>Qty</th>
              <th>Price</th>
            </tr>
          </thead>
          <tbody>
            ${itemRows}
          </tbody>
        </table>
        <div class="total">Total: ${esc(orderTotal)}</div>
        <div class="footer">
          <p>Valorform © ${new Date().getFullYear()} • All rights reserved</p>
          <p>This is your official payment receipt. Please save for your records.</p>
        </div>
      </body>
      </html>
    `;
    // The new window has no Trusted Types policy of its own, so pass the markup
    // through this page's default policy when the browser enforces one.
    const tt = (window as unknown as { trustedTypes?: { defaultPolicy?: { createHTML?: (html: string) => unknown } } }).trustedTypes;
    const trustedReceipt = tt?.defaultPolicy?.createHTML ? tt.defaultPolicy.createHTML(receiptHtml) : receiptHtml;
    receiptWindow.document.write(trustedReceipt as string);
    receiptWindow.document.close();
    setTimeout(() => receiptWindow.print(), 500);
  }, [orderItems, orderTotal, orderEmail]);

  // The cart has been paid for; empty it. The order shown and emailed below
  // comes from the paid order on the server, never from this browser's cart.
  useEffect(() => {
    clearCart();
    clearCheckoutDetails();
    // Once, on arrival: clearCart is a new function on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Live webhook finalization via Supabase Realtime — replaces polling.
  // States: 'waiting' (no signal yet), 'confirmed' (purchase row appeared),
  // 'delayed' (no signal after 20s — webhook is taking longer than usual).
  const [finalizationState, setFinalizationState] = useState<"waiting" | "confirmed" | "delayed">("waiting");
  const [confirmation, setConfirmation] = useState<{ displayId?: string; sentAt?: string; ok?: boolean } | null>(null);
  useEffect(() => {
    const sessionId = searchParams.get("session_id");
    if (!sessionId) { setFinalizationState("confirmed"); return; }

    // Fire-and-forget admin + client confirmation. Idempotent per session.
    supabase.functions.invoke("notify-admin-of-purchase", { body: { sessionId, source: "payment_success" } })
      .then(({ data, error }) => {
        if (error) { console.error("admin notify failed", error); return; }
        const d = data as { ok?: boolean; displayId?: string; confirmationSentAt?: string } | null;
        if (d) setConfirmation({ ok: d.ok, displayId: d.displayId, sentAt: d.confirmationSentAt });
      })
      .catch((e) => console.error("admin notify failed", e));

    let resolved = false;
    const markConfirmed = () => { if (!resolved) { resolved = true; setFinalizationState("confirmed"); } };

    supabase.from("purchases").select("id, display_id").eq("stripe_session_id", sessionId).maybeSingle()
      .then(({ data }) => {
        if (data) {
          markConfirmed();
          const row = data as { display_id?: string };
          if (row.display_id) setConfirmation((c) => ({ ...(c || {}), displayId: row.display_id }));
        }
      });

    const channel = supabase
      .channel(`purchase-finalize-${sessionId}`)
      .on("postgres_changes",
        { event: "INSERT", schema: "public", table: "purchases", filter: `stripe_session_id=eq.${sessionId}` },
        (payload) => {
          markConfirmed();
          const row = (payload.new as { display_id?: string } | null);
          if (row?.display_id) setConfirmation((c) => ({ ...(c || {}), displayId: row.display_id }));
        }
      )
      .subscribe();

    const delayTimer = setTimeout(() => {
      if (!resolved) setFinalizationState("delayed");
    }, 20_000);

    return () => {
      clearTimeout(delayTimer);
      supabase.removeChannel(channel);
    };
  }, [searchParams]);

  // Once the purchase is confirmed, ask the server to email the confirmation.
  // Only the checkout id is sent; the server reads items, quantities, amounts
  // and the recipient from the paid order and returns them for the summary.
  useEffect(() => {
    const sessionId = searchParams.get("session_id");
    if (!sessionId || finalizationState !== "confirmed" || emailSentRef.current) return;
    emailSentRef.current = true;
    let cancelled = false;
    (async () => {
      // Guests have no account to prove the order is theirs; their receipt is
      // emailed automatically once the payment is confirmed.
      const { data: auth } = await supabase.auth.getSession();
      if (!auth.session || cancelled) return;
      setSending(true);
      try {
        const { data, error } = await supabase.functions.invoke("send-order-confirmation", {
          body: { sessionId, language: i18n.language },
        });
        if (cancelled || error) return;
        const result = data as { success?: boolean; duplicate?: boolean; order?: PaidOrder } | null;
        if (result?.order) {
          setOrderItems(result.order.items);
          setOrderTotal(result.order.total);
          setOrderEmail(result.order.email);
        }
        if (result?.success) {
          setEmailSent(true);
          if (!result.duplicate) toast.success(t("paymentSuccess.confirmationSent"));
        }
      } catch {
        console.error("Order confirmation request failed");
      } finally {
        if (!cancelled) setSending(false);
      }
    })();
    return () => { cancelled = true; };
  }, [finalizationState, searchParams, i18n.language, t]);

  // Set by the booking payment page: the appointment this payment reserved.
  const bookedMatch = /^(\d{4}-\d{2}-\d{2})T(\d{2}:00)$/.exec(searchParams.get("booked") || "");
  const bookedSlot = bookedMatch && {
    date: new Date(`${bookedMatch[1]}T12:00:00Z`).toLocaleDateString(i18n.language, {
      weekday: "long", year: "numeric", month: "long", day: "numeric", timeZone: "UTC",
    }),
    time: bookedMatch[2],
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main id="main-content">
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-2xl text-center">
          <div className="mb-8 flex justify-center">
            {sending ? (
              <Loader2 className="w-24 h-24 text-primary animate-spin" />
            ) : (
              <CheckCircle className="w-24 h-24 text-green-500" />
            )}
          </div>
          
          <h1 className="text-4xl md:text-5xl font-bold mb-6 text-foreground">
            {t("paymentSuccess.title")}
          </h1>
          
          <p className="text-xl text-muted-foreground mb-8">
            {t("paymentSuccess.thankYou")}
            {emailSent ? ` ${t("paymentSuccess.emailSent")}` : "."}
          </p>

          {finalizationState === "confirmed" && bookedSlot && (
            <p className="text-lg font-semibold text-foreground mb-8">
              {t("bookPage.paid", { date: bookedSlot.date, time: bookedSlot.time })}
            </p>
          )}

          {orderItems.length > 0 && (
            <Card className="bg-card border-border mb-8 text-left">
              <CardContent className="p-6">
                <h3 className="font-bold text-foreground mb-4">{t("paymentSuccess.orderSummary")}</h3>
                {orderItems.map((item, idx) => (
                  <div key={idx} className="flex justify-between py-2 border-b border-border last:border-0">
                    <div>
                      <p className="text-foreground">{item.name}</p>
                      {item.quantity > 1 && <p className="text-sm text-muted-foreground">× {item.quantity}</p>}
                    </div>
                    <p className="text-primary font-semibold">{item.price}</p>
                  </div>
                ))}
                <div className="flex justify-between pt-4 font-bold text-lg">
                  <span className="text-foreground">{t("checkout.total")}</span>
                  <span className="text-primary">{orderTotal}</span>
                </div>
              </CardContent>
            </Card>
          )}

          {finalizationState === "waiting" && (
            <p className="text-sm text-muted-foreground mb-4 flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              Finalizing your purchase…
            </p>
          )}
          {finalizationState === "confirmed" && searchParams.get("session_id") && (
            <p className="text-sm text-green-600 mb-4 flex items-center justify-center gap-2">
              <CheckCircle className="w-4 h-4" />
              Purchase confirmed and entitlements activated.
            </p>
          )}
          {finalizationState === "delayed" && (
            <Card className="bg-amber-500/10 border-amber-500/30 mb-4">
              <CardContent className="p-4 text-sm text-left">
                <p className="font-semibold mb-1">Still finalizing — this is taking longer than usual.</p>
                <p className="text-muted-foreground">
                  Your payment was received successfully. Stripe is delivering the confirmation event to our server.
                  This usually clears within a couple of minutes; you can safely close this tab and your receipt will still arrive by email.
                </p>
              </CardContent>
            </Card>
          )}

          {(confirmation?.displayId || confirmation?.sentAt) && (
            <Card className="bg-green-500/10 border-green-500/30 mb-4">
              <CardContent className="p-4 text-sm text-left space-y-1">
                <p className="font-semibold flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  Order confirmation {confirmation?.ok === false ? "pending" : "sent"}
                </p>
                {confirmation.displayId && (
                  <p className="text-muted-foreground">
                    Order ID: <span className="font-mono text-foreground">{confirmation.displayId}</span>
                  </p>
                )}
                {confirmation.sentAt && (
                  <p className="text-muted-foreground">
                    Confirmation sent: {new Date(confirmation.sentAt).toLocaleString()}
                  </p>
                )}
              </CardContent>
            </Card>
          )}


          <p className="text-muted-foreground mb-8">
            {t("paymentSuccess.teamContact")}
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center flex-wrap">
            {searchParams.get("session_id") && (
              <ResendReceiptButton stripeSessionId={searchParams.get("session_id")!} className="flex flex-wrap gap-2 justify-center" />
            )}
            {orderItems.length > 0 && (
              <Button
                onClick={generateReceiptPDF}
                size="lg"
                variant="outline"
              >
                <Download className="mr-2 h-4 w-4" />
                {t("paymentSuccess.downloadReceipt")}
              </Button>
            )}
            <Button 
              onClick={() => navigate("/")}
              size="lg"
              className="shadow-accent-glow"
            >
              {t("paymentSuccess.returnHome")}
            </Button>
            <Button 
              onClick={() => navigate("/view-plans")}
              variant="outline"
              size="lg"
            >
              {t("paymentSuccess.viewMorePlans")}
            </Button>
          </div>
        </div>
      </div>

      <ScrollToTop />
      </main>
      <Footer />
    </div>
  );
};

export default PaymentSuccess;

import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useEffect, useRef, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, CreditCard, Trash2 } from "lucide-react";
import { resolveCartPrice } from "@/lib/stripePrices";
import { isComingSoonId } from "@/lib/comingSoon";
import { z } from "zod";
import { useTranslation } from "react-i18next";
import { useCurrencyFormat } from "@/hooks/useCurrencyFormat";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MapPin, Globe } from "lucide-react";
import { QuantityStepper } from "@/components/QuantityStepper";
import { isFramed, loadCheckoutDetails, saveCheckoutDetails } from "@/lib/paymentRedirect";

const LOCATION_OPTIONS = [
  { value: "munich", labelKey: "checkout.locationMunich" },
];

const emailSchema = z.string()
  .trim()
  .email({ message: "checkout.errEmail" })
  .max(254, { message: "checkout.errEmailLong" });

const nameSchema = z.string().trim().min(2, { message: "checkout.errName" }).max(120);
const phoneSchema = z.string().trim().min(6, { message: "checkout.errPhone" }).max(32)
  .regex(/^[\d+\-\s()]+$/, { message: "checkout.errPhoneChars" });

// Field errors hold translation keys, so they follow the visitor's language.
type FieldErrors = { fullName?: string; email?: string; phone?: string };
type PaymentLink = { url: string; mode: "payment" | "subscription" };

const Checkout = () => {
  const { t } = useTranslation();
  const { items, clearCart, removeItem } = useCart();
  // Details survive leaving for the payment page and coming back.
  const [saved] = useState(loadCheckoutDetails);
  const [email, setEmail] = useState(saved.email);
  const [fullName, setFullName] = useState(saved.fullName);
  const [phone, setPhone] = useState(saved.phone);
  // With a single location there is nothing to choose, so it is preselected.
  const [location, setLocation] = useState<string>(LOCATION_OPTIONS.length === 1 ? LOCATION_OPTIONS[0].value : "");
  const [paymentLinks, setPaymentLinks] = useState<PaymentLink[]>([]);
  const cartRevision = useRef(0);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Record<keyof FieldErrors, boolean>>({ fullName: false, email: false, phone: false });
  const { toast } = useToast();
  const navigate = useNavigate();
  const { formatPrice, isLoading: isLoadingRates } = useCurrencyFormat();

  useEffect(() => {
    saveCheckoutDetails({ fullName, email, phone });
  }, [fullName, email, phone]);

  // A payment link belongs to the cart it was made for. The revision also
  // rejects a response that arrives after the visitor edited the cart.
  useEffect(() => {
    cartRevision.current += 1;
    setPaymentLinks([]);
  }, [items]);

  const validateField = (field: keyof FieldErrors, value: string): string | undefined => {
    if (field === "email") {
      const r = emailSchema.safeParse(value);
      return r.success ? undefined : r.error.issues[0]?.message;
    }
    if (field === "fullName") {
      const r = nameSchema.safeParse(value);
      return r.success ? undefined : r.error.issues[0]?.message;
    }
    const r = phoneSchema.safeParse(value);
    return r.success ? undefined : r.error.issues[0]?.message;
  };

  const handleBlur = (field: keyof FieldErrors, value: string) => {
    setTouched((t) => ({ ...t, [field]: true }));
    setErrors((e) => ({ ...e, [field]: validateField(field, value) }));
  };

  const fieldClass = (field: keyof FieldErrors) =>
    `bg-background ${touched[field] && errors[field] ? "border-destructive focus-visible:ring-destructive" : touched[field] && !errors[field] ? "border-green-500/60" : ""}`;


  const handleCheckout = async () => {
    const nextErrors: FieldErrors = {
      fullName: validateField("fullName", fullName),
      email: validateField("email", email),
      phone: validateField("phone", phone),
    };
    setTouched({ fullName: true, email: true, phone: true });
    setErrors(nextErrors);
    if (nextErrors.fullName || nextErrors.email || nextErrors.phone) {
      toast({
        title: t("checkout.formIncompleteTitle"),
        description: t(nextErrors.fullName || nextErrors.email || nextErrors.phone || "checkout.tryAgain"),
        variant: "destructive",
      });
      return;
    }
    const emailResult = emailSchema.safeParse(email);
    const nameResult = nameSchema.safeParse(fullName);
    const phoneResult = phoneSchema.safeParse(phone);
    if (!emailResult.success || !nameResult.success || !phoneResult.success) return;

    // Defense-in-depth: refuse to start checkout if any Coming Soon item slipped through.
    const comingSoon = items.filter((i) => isComingSoonId(i.id));
    if (comingSoon.length > 0) {
      toast({
        title: t("checkout.notAvailableTitle"),
        description: t("checkout.notAvailableDesc", { items: comingSoon.map((i) => i.name).join(", ") }),
        variant: "destructive",
      });
      return;
    }

    const validatedEmail = emailResult.data;

    const hasInPersonItems = items.some(i => i.mode !== "subscription");
    if (hasInPersonItems && !location) {
      toast({
        title: t("checkout.locationRequiredTitle"),
        description: t("checkout.locationRequiredDesc"),
        variant: "destructive",
      });
      return;
    }


    const stripeItems = items.map(item => {
      const resolved = resolveCartPrice(item);

      return {
        priceId: resolved?.priceId || "",
        mode: resolved?.mode || "payment",
        monthsCount: resolved?.monthsCount,
        quantity: item.quantity,
        name: item.name,
        category: item.category,
        packType: item.packType,
        duration: item.duration,
      };
    });

    const missing = stripeItems.filter(i => !i.priceId);
    if (missing.length > 0) {
      const cartDump = items.map(i =>
        `• ${i.name} (id=${i.id}, category=${i.category || "—"}, pack=${i.packType || "—"}, duration=${i.duration || "—"}, qty=${i.quantity})`
      ).join("\n");
      const failedDump = missing.map(m =>
        `• ${m.name} (category=${m.category || "—"}, pack=${m.packType || "—"}, duration=${m.duration || "—"})`
      ).join("\n");
      const body = encodeURIComponent(
        `Hi Valorform team,\n\nI couldn't complete a purchase because the items below aren't mapped to a Stripe price.\n\n` +
        `Failing items:\n${failedDump}\n\nFull cart:\n${cartDump}\n\nMy email: ${email || "(not entered)"}\n\nThanks!`
      );
      const subject = encodeURIComponent(`Checkout error — ${missing.length} unmapped item(s)`);
      const mailto = `mailto:inquiry@valorform.com?subject=${subject}&body=${body}`;

      toast({
        title: t("checkout.unmappedTitle", { items: missing.map(i => i.name).join(", ") }),
        description: (
          <div className="space-y-2">
            <p>{t("checkout.unmappedDesc")}</p>
            <ul className="text-xs list-disc pl-4">
              {missing.map((m, idx) => (
                <li key={idx}><span className="font-semibold">{m.name}</span> <span className="opacity-70">(id: {items.find(i => i.name === m.name)?.id || "unknown"})</span></li>
              ))}
            </ul>
            <a href={mailto} className="inline-block underline font-medium">{t("checkout.contactSupport")}</a>
          </div>
        ),
        variant: "destructive",
        duration: 15000,
      });
      return;
    }


    setIsLoading(true);

    // Snapshot the exact cart, email, currency, and resolved Stripe items so the
    // PaymentFailed page can restore the same prices on retry — no re-pricing drift.
    const idempotencyKey = `ck_${crypto.randomUUID()}`;
    try {
      sessionStorage.setItem(
        "valorform:lastCheckout",
        JSON.stringify({
          items,
          stripeItems,
          email: validatedEmail,
          customerName: nameResult.data,
          customerPhone: phoneResult.data,
          inPersonLocation: location,
          idempotencyKey,
          savedAt: Date.now(),
        })
      );
    } catch { /* ignore quota errors */ }

    const requestRevision = cartRevision.current;
    try {
      const { data, error } = await supabase.functions.invoke("create-payment", {
        body: { items: stripeItems, customerEmail: validatedEmail, customerName: nameResult.data, customerPhone: phoneResult.data, clientIdempotencyKey: idempotencyKey, inPersonLocation: location },
      });

      if (error) throw error;

      if (data?.error) throw new Error(t("checkout.tryAgain"));

      const links: PaymentLink[] = Array.isArray(data?.urls) && data.urls.length > 0
        ? data.urls.filter((u: PaymentLink) => typeof u?.url === "string")
        : data?.url ? [{ url: data.url, mode: "payment" }] : [];
      if (links.length === 0) throw new Error(t("checkout.tryAgain"));
      if (requestRevision !== cartRevision.current) return;
 
      if (links.length === 1 && !isFramed()) {
        // Same tab: a new tab opened after waiting for the server is blocked
        // by phones and Safari, which left visitors on a page that did nothing.
        toast({ title: t("checkout.redirecting") });
        window.location.assign(links[0].url);
        return;
      }

      // A cart with single sessions and a monthly plan needs two payments, and
      // inside a frame the payment page cannot load at all. Either way each
      // payment is a link the visitor taps, which no browser blocks.
      setPaymentLinks(links);
      toast(links.length > 1
        ? { title: t("checkout.twoPaymentsTitle"), description: t("checkout.twoPaymentsDesc") }
        : { title: t("checkout.openPaymentTitle"), description: t("checkout.openPaymentDesc") });
    } catch (error) {
      console.error("Checkout error:", error instanceof Error ? error.name : "unknown");
      toast({
        title: t("checkout.checkoutFailed"),
        description: t("checkout.tryAgain"),
        variant: "destructive",
      });
      navigate(`/payment-failed?reason=create_failed`);
    } finally {
      setIsLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <main id="main-content">
        <div className="pt-32 pb-20 px-4">
          <div className="container mx-auto max-w-2xl text-center">
            <h1 className="text-4xl font-bold mb-6 text-foreground">{t("checkout.cartEmpty")}</h1>
            <Button onClick={() => navigate("/view-plans")}>{t("checkout.viewPlans")}</Button>
          </div>
        </div>
        </main>
        <Footer />
      </div>
    );
  }

  const calculateTotal = () => {
    return items.reduce((total, item) => {
      const price = parseFloat(item.price.replace(/[£€zł,\s]/g, ''));
      return total + price * item.quantity;
    }, 0);
  };

  const formattedTotal = formatPrice(calculateTotal());
  const hasSubscription = items.some(i => i.mode === "subscription");
  const hasInPerson = items.some(i => i.mode !== "subscription");

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main id="main-content">
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <h1 className="text-5xl md:text-6xl font-bold mb-12 text-foreground">
            {t("checkout.title")}
          </h1>

          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h2 className="text-2xl font-bold mb-6 text-foreground">{t("checkout.orderSummary")}</h2>
              <div className="space-y-4">
                {items.map((item) => (
                  <Card key={item.id} className="bg-card border-border">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-bold text-foreground">{item.name}</h3>
                          <p className="text-sm text-muted-foreground">{item.duration}</p>
                          {item.packType && (
                            <p className="text-sm text-muted-foreground">{item.packType}</p>
                          )}
                          <div className="text-lg font-bold text-primary mt-2">
                            {isLoadingRates ? (
                              <Skeleton className="h-6 w-20" />
                            ) : (
                              formatPrice(item.price)
                            )}
                          </div>
                          <QuantityStepper item={item} />
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={t("cart.removeItem", { name: item.name, defaultValue: `Remove ${item.name}` })}
                          onClick={() => removeItem(item.id)}
                          className="text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              
              <Card className="bg-card border-border mt-6">
                <CardContent className="p-6">
                  <div className="flex justify-between items-center text-xl font-bold">
                    <span className="text-foreground">{t("checkout.total")}:</span>
                    <span className="text-primary">
                      {isLoadingRates ? (
                        <Skeleton className="h-8 w-24" />
                      ) : (
                        formattedTotal
                      )}
                    </span>
                  </div>
                  {!isLoadingRates && calculateTotal() < 5 && (
                    <p className="mt-3 text-xs text-green-600 dark:text-green-400">
                      ✓ {t("checkout.feeWaived")}
                    </p>
                  )}
                  {!isLoadingRates && calculateTotal() >= 5 && (
                    <p className="mt-3 text-xs text-muted-foreground">
                      {t("checkout.feeNote")}
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>

            <div>
              <h2 className="text-2xl font-bold mb-6 text-foreground">{t("checkout.yourDetails")}</h2>
              <Card className="bg-card border-border">
                <CardContent className="p-6 space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="fullName" className="text-foreground">{t("checkout.fullName")}</Label>
                    <Input
                      id="fullName"
                      type="text"
                      placeholder={t("checkout.fullNamePlaceholder")}
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (touched.fullName) setErrors((er) => ({ ...er, fullName: validateField("fullName", e.target.value) }));
                      }}
                      onBlur={() => handleBlur("fullName", fullName)}
                      className={fieldClass("fullName")}
                      maxLength={120}
                      autoComplete="name"
                      autoCapitalize="words"
                      aria-invalid={!!errors.fullName}
                      disabled={isLoading}
                    />
                    {touched.fullName && errors.fullName && (
                      <p className="text-xs text-destructive" role="alert">{t(errors.fullName)}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-foreground">{t("checkout.emailAddress")}</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder={t("checkout.emailPlaceholder")}
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (touched.email) setErrors((er) => ({ ...er, email: validateField("email", e.target.value) }));
                      }}
                      onBlur={() => handleBlur("email", email)}
                      className={fieldClass("email")}
                      maxLength={254}
                      autoComplete="email"
                      inputMode="email"
                      aria-invalid={!!errors.email}
                      disabled={isLoading}
                    />
                    {touched.email && errors.email ? (
                      <p className="text-xs text-destructive" role="alert">{t(errors.email)}</p>
                    ) : (
                      <p className="text-xs text-muted-foreground">{t("checkout.emailHelp")}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-foreground">{t("checkout.phone")}</Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="+49 170 1234567"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (touched.phone) setErrors((er) => ({ ...er, phone: validateField("phone", e.target.value) }));
                      }}
                      onBlur={() => handleBlur("phone", phone)}
                      className={fieldClass("phone")}
                      maxLength={32}
                      autoComplete="tel"
                      aria-invalid={!!errors.phone}
                      disabled={isLoading}
                    />
                    {touched.phone && errors.phone ? (
                      <p className="text-xs text-destructive" role="alert">{t(errors.phone)}</p>
                    ) : (
                      <p className="text-xs text-muted-foreground">
                        {t("checkout.phoneHelp")}
                      </p>
                    )}
                  </div>


                  <div className="space-y-2">
                    <Label className="text-foreground flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      {t("checkout.serviceLocation")}
                    </Label>
                    {hasInPerson && (
                      <Select value={location} onValueChange={setLocation}>
                        <SelectTrigger className="bg-background">
                          <SelectValue placeholder={t("checkout.selectLocation")} />
                        </SelectTrigger>
                        <SelectContent>
                          {LOCATION_OPTIONS.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {t(opt.labelKey)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                    {hasSubscription && (
                      <div className="flex items-start gap-2 text-sm text-muted-foreground bg-muted/30 rounded-md p-3">
                        <Globe className="h-4 w-4 mt-0.5 shrink-0" />
                        <span>
                          <span className="font-medium text-foreground">{t("checkout.locationOnline")}</span>
                          <br />
                          {t("checkout.locationOnlineNote")}
                        </span>
                      </div>
                    )}
                    {hasInPerson && (
                      <p className="text-xs text-muted-foreground">
                        {t("checkout.serviceLocationHelp")}
                      </p>
                    )}
                  </div>

                  <div className="bg-muted/50 rounded-lg p-4">

                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <CreditCard className="h-4 w-4" />
                      <span>{t("checkout.securePayment")}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      {t("checkout.stripeRedirect")}
                    </p>
                  </div>

                  {paymentLinks.length > 0 && (
                    <div className="rounded-lg border border-primary/50 p-4 space-y-3" role="status">
                      <p className="font-semibold text-foreground">{t(paymentLinks.length > 1 ? "checkout.twoPaymentsTitle" : "checkout.openPaymentTitle")}</p>
                      <p className="text-sm text-muted-foreground">{t(paymentLinks.length > 1 ? "checkout.twoPaymentsDesc" : "checkout.openPaymentDesc")}</p>
                      {paymentLinks.map((link, idx) => (
                        <Button key={link.url} asChild variant={idx === 0 ? "default" : "outline"} className="w-full">
                          <a href={link.url} target="_blank" rel="noopener noreferrer">
                            {paymentLinks.length === 1
                              ? t("checkout.openPaymentButton")
                              : `${idx + 1}. ${link.mode === "subscription" ? t("checkout.payPlan") : t("checkout.paySessions")}`}
                          </a>
                        </Button>
                      ))}
                    </div>
                  )}

                  <Button 
                    onClick={handleCheckout} 
                    className="w-full shadow-accent-glow"
                    size="lg"
                    disabled={isLoading || paymentLinks.length > 0}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        {t("checkout.processing")}
                      </>
                    ) : (
                      <>
                        <CreditCard className="mr-2 h-4 w-4" />
                        {t("checkout.proceedToPayment")}
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      <ScrollToTop />
      </main>
      <Footer />
    </div>
  );
};

export default Checkout;

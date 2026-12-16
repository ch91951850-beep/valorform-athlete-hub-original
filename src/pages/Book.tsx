import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { de, enGB, nl, pl } from "date-fns/locale";
import { toast } from "sonner";
import { PaymentLinkNotice } from "@/components/PaymentLinkNotice";
import { isFramed, loadCheckoutDetails, saveCheckoutDetails } from "@/lib/paymentRedirect";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { loadBackend } from "@/lib/backend";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useCurrencyFormat } from "@/hooks/useCurrencyFormat";
import { BOOKING_OFFERS, OTHER_SERVICES, findOffer, freeSlots, isBookableDay, slotsForDay } from "@/lib/booking";

const CALENDAR_LOCALES = { de, en: enGB, nl, pl } as const;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[\d+\-\s()/.]{6,32}$/;
const SERVER_ERRORS = ["slot_taken", "slot_invalid", "too_many"];

type FieldErrors = Partial<Record<"name" | "email" | "phone", string>>;

/** Online booking: service, day, time, contact details, then the payment page. The time is reserved once the payment arrived. */
const NOTES_KEY = "valorform:bookingNotes";

export default function Book() {
  const { t, i18n } = useTranslation();
  const lang = (i18n.language || "en").slice(0, 2) as keyof typeof CALENDAR_LOCALES;
  const [params, setParams] = useSearchParams();
  const queryClient = useQueryClient();
  const { user, profile } = useUserProfile();
  const { formatPrice } = useCurrencyFormat();

  const offer = findOffer(params.get("offer"));
  const date = DATE_RE.test(params.get("date") || "") && slotsForDay(params.get("date")!).length ? params.get("date")! : "";
  const cancelledParam = params.get("cancelled");
  const releaseToken = params.get("releaseToken");

  // Details survive leaving for the payment page and coming back (this tab only).
  const [saved] = useState(loadCheckoutDetails);
  const [name, setName] = useState(saved.fullName);
  const [email, setEmail] = useState(saved.email);
  const [phone, setPhone] = useState(saved.phone);
  const [notes, setNotes] = useState(() => {
    try { return sessionStorage.getItem(NOTES_KEY) || ""; } catch { return ""; }
  });
  const [payLink, setPayLink] = useState("");
  const bookingRevision = useRef(0);
  useEffect(() => {
    saveCheckoutDetails({ fullName: name, email, phone });
    try { sessionStorage.setItem(NOTES_KEY, notes); } catch { /* storage unavailable */ }
  }, [name, email, phone, notes]);
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [showCancelled] = useState(!!cancelledParam);

  // A signed-in client's known details are filled in once; they stay editable.
  useEffect(() => {
    if (!user) return;
    setEmail((v) => v || user.email || "");
    setName((v) => v || profile?.full_name || "");
  }, [user, profile]);

  const setParam = (changes: Record<string, string | null>) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      for (const [key, value] of Object.entries(changes)) {
        if (value) next.set(key, value);
        else next.delete(key);
      }
      return next;
    }, { replace: true, preventScrollReset: true });

  const taken = useQuery({
    queryKey: ["booked-slots", date],
    enabled: !!date,
    queryFn: async () => {
      const backend = await loadBackend();
      const { data, error } = await backend.rpc("booked_slots", { _date: date });
      if (error) throw error;
      return (data ?? []).map((row) => row.slot);
    },
  });

  // Back from a cancelled payment page: the held time is given back.
  const released = useRef(false);
  useEffect(() => {
    if (!cancelledParam || released.current) return;
    released.current = true;
    (async () => {
      try {
        if (UUID_RE.test(cancelledParam) && /^[a-f0-9]{64}$/.test(releaseToken || "")) {
          const backend = await loadBackend();
          await backend.functions.invoke("create-booking", { body: { release: cancelledParam, releaseToken } });
          await queryClient.invalidateQueries({ queryKey: ["booked-slots"] });
        }
      } catch {
        /* the hold runs out by itself */
      } finally {
        setParam({ cancelled: null, releaseToken: null });
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cancelledParam]);

  const daySlots = useMemo(() => slotsForDay(date), [date]);
  const free = useMemo(() => new Set(taken.data ? freeSlots(date, taken.data) : []), [date, taken.data]);
  const time = free.has(params.get("time") || "") ? params.get("time")! : "";

  const bookingFingerprint = JSON.stringify([offer?.key, date, time, name, email, phone, notes]);
  useEffect(() => {
    // A payment link belongs to the exact booking that created it.
    bookingRevision.current += 1;
    setPayLink("");
  }, [bookingFingerprint]);

  const offers = useMemo(
    () => BOOKING_OFFERS.slice().sort((a, b) => t(a.titleKey).localeCompare(t(b.titleKey), lang)),
    [t, lang],
  );
  const others = useMemo(
    () => OTHER_SERVICES.slice().sort((a, b) => t(a.titleKey).localeCompare(t(b.titleKey), lang)),
    [t, lang],
  );
  const offerName = (o: (typeof BOOKING_OFFERS)[number]) => (o.variant ? `${t(o.titleKey)} – ${o.variant}` : t(o.titleKey));
  const longDate = date
    ? new Date(`${date}T12:00:00Z`).toLocaleDateString(lang, { weekday: "long", year: "numeric", month: "long", day: "numeric", timeZone: "UTC" })
    : "";

  const pay = useMutation({
    mutationFn: async () => {
      const requestRevision = bookingRevision.current;
      const backend = await loadBackend();
      const { data, error } = await backend.functions.invoke("create-booking", {
        body: { offer: offer!.key, date, time, name: name.trim(), email: email.trim(), phone: phone.trim(), notes: notes.trim() || undefined, language: lang, website },
      });
      if (error) {
        let code = "failed";
        try {
          const body = await (error as { context?: Response }).context?.json();
          if (typeof body?.error === "string") code = body.error;
        } catch {
          /* keep the general message */
        }
        throw new Error(code);
      }
      if (typeof data?.url !== "string") throw new Error("failed");
      return { url: data.url as string, requestRevision };
    },
    // Same tab: phones and Safari block a new window after a wait. Inside a
    // frame the payment page cannot load, so the visitor gets a link to tap.
    onSuccess: ({ url, requestRevision }) => {
      if (requestRevision !== bookingRevision.current) return;
      if (isFramed()) setPayLink(url);
      else window.location.assign(url);
    },
    onError: (error: Error) => {
      const code = SERVER_ERRORS.includes(error.message) ? error.message : "failed";
      toast.error(t(`bookPage.errors.${code}`));
      if (code === "slot_taken" || code === "slot_invalid") {
        setParam({ time: null });
        void queryClient.invalidateQueries({ queryKey: ["booked-slots", date] });
      }
    },
  });

  const clearError = (field: keyof FieldErrors) => setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!offer || !date || !time) {
      toast.error(t("bookPage.errors.incomplete"));
      return;
    }
    const next: FieldErrors = {};
    if (name.trim().length < 2) next.name = t("bookPage.errors.name");
    if (!EMAIL_RE.test(email.trim())) next.email = t("bookPage.errors.email");
    if (!PHONE_RE.test(phone.trim())) next.phone = t("bookPage.errors.phone");
    setErrors(next);
    if (Object.keys(next).length) return;
    pay.mutate();
  };

  const infoItems = t("bookPage.infoItems", { returnObjects: true });
  const choice = (selected: boolean) =>
    cn(
      "rounded-lg border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      selected ? "border-primary bg-primary/10" : "border-border bg-card hover:border-primary/60",
    );

  return (
    <div className="min-h-screen bg-background">
      <SEO title={t("bookPage.title")} description={t("bookPage.description")} path="/book" breadcrumbName={t("bookPage.navLabel")} />
      <Navigation />
      <main id="main-content" className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">{t("bookPage.h1")}</h1>
          <p className="text-lg text-muted-foreground mb-8 leading-relaxed">{t("bookPage.intro")}</p>

          {showCancelled && (
            <p role="status" className="mb-8 rounded-lg border border-primary/40 bg-primary/10 p-4 text-foreground">
              {t("bookPage.cancelled")}
            </p>
          )}

          <form onSubmit={submit} noValidate className="space-y-10">
            <section aria-labelledby="book-step-1">
              <h2 id="book-step-1" className="text-2xl font-bold text-foreground mb-4">{t("bookPage.step1Title")}</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {offers.map((o) => (
                  <button key={o.key} type="button" aria-pressed={offer?.key === o.key} className={choice(offer?.key === o.key)} onClick={() => setParam({ offer: o.key })}>
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="font-semibold text-foreground">{offerName(o)}</span>
                      <span className="whitespace-nowrap font-semibold text-primary">{formatPrice(o.eur)}</span>
                    </span>
                  </button>
                ))}
              </div>
              {offer && (
                <p className="mt-3 text-sm">
                  <Link to={offer.path} className="text-primary underline underline-offset-4">{t("bookPage.serviceLink")}: {t(offer.titleKey)}</Link>
                </p>
              )}
              <h3 className="mt-6 text-lg font-semibold text-foreground">{t("bookPage.otherTitle")}</h3>
              <p className="text-muted-foreground mb-2">{t("bookPage.otherText")}</p>
              <ul className="space-y-1 text-muted-foreground">
                {others.map((o) => (
                  <li key={o.path}>
                    <Link to={o.path} className="text-foreground underline underline-offset-4">{t(o.titleKey)}</Link>
                    {" – "}
                    {o.reason === "soon" ? t("bookPage.comingSoon") : (
                      <>
                        {t("bookPage.onRequest")} (<Link to="/contact" className="text-primary underline underline-offset-4">{t("bookPage.askLink")}</Link>)
                      </>
                    )}
                  </li>
                ))}
              </ul>
            </section>

            <div className="grid gap-10 md:grid-cols-2">
              <section aria-labelledby="book-step-2">
                <h2 id="book-step-2" className="text-2xl font-bold text-foreground mb-4">{t("bookPage.step2Title")}</h2>
                <Card className="bg-card border-border inline-block">
                  <CardContent className="p-2">
                    <Calendar
                      mode="single"
                      aria-label={t("bookPage.calendarLabel")}
                      locale={CALENDAR_LOCALES[lang] ?? enGB}
                      selected={date ? new Date(`${date}T12:00:00`) : undefined}
                      onSelect={(day) => setParam({ date: day ? format(day, "yyyy-MM-dd") : null, time: null })}
                      disabled={(day) => !isBookableDay(format(day, "yyyy-MM-dd"))}
                      fromDate={new Date()}
                      className="pointer-events-auto"
                    />
                  </CardContent>
                </Card>
              </section>

              <section aria-labelledby="book-step-3">
                <h2 id="book-step-3" className="text-2xl font-bold text-foreground mb-4">{t("bookPage.step3Title")}</h2>
                {!date && <p className="text-muted-foreground">{t("bookPage.pickDayFirst")}</p>}
                {date && taken.isLoading && <p className="text-muted-foreground" role="status">{t("bookPage.loadingSlots")}</p>}
                {date && taken.isError && <p className="text-destructive" role="alert">{t("bookPage.slotsError")}</p>}
                {date && taken.data && (
                  <>
                    <p className="mb-3 font-semibold text-foreground">{longDate}</p>
                    {free.size === 0 ? (
                      <p className="text-muted-foreground">{t("bookPage.noSlots")}</p>
                    ) : (
                      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                        {daySlots.map((slot) => {
                          const open = free.has(slot);
                          return (
                            <Button
                              key={slot}
                              type="button"
                              variant={time === slot ? "default" : "outline"}
                              disabled={!open}
                              aria-pressed={time === slot}
                              aria-label={open ? undefined : t("bookPage.slotTaken", { time: slot })}
                              className={cn(!open && "line-through")}
                              onClick={() => setParam({ time: slot })}
                            >
                              {slot}
                            </Button>
                          );
                        })}
                      </div>
                    )}
                    <p className="mt-3 text-sm text-muted-foreground">{t("bookPage.timeZone")}</p>
                  </>
                )}
              </section>
            </div>

            <section aria-labelledby="book-step-4">
              <h2 id="book-step-4" className="text-2xl font-bold text-foreground mb-4">{t("bookPage.step4Title")}</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="book-name">{t("bookPage.name")}</Label>
                  <Input id="book-name" autoComplete="name" maxLength={120} value={name} onChange={(e) => { setName(e.target.value); clearError("name"); }} aria-invalid={!!errors.name} aria-describedby={errors.name ? "book-name-error" : undefined} />
                  {errors.name && <p id="book-name-error" className="text-sm text-destructive">{errors.name}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="book-phone">{t("bookPage.phone")}</Label>
                  <Input id="book-phone" type="tel" autoComplete="tel" maxLength={32} value={phone} onChange={(e) => { setPhone(e.target.value); clearError("phone"); }} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? "book-phone-error" : undefined} />
                  {errors.phone && <p id="book-phone-error" className="text-sm text-destructive">{errors.phone}</p>}
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="book-email">{t("bookPage.email")}</Label>
                  <Input id="book-email" type="email" autoComplete="email" maxLength={254} value={email} onChange={(e) => { setEmail(e.target.value); clearError("email"); }} aria-invalid={!!errors.email} aria-describedby={errors.email ? "book-email-error" : undefined} />
                  {errors.email && <p id="book-email-error" className="text-sm text-destructive">{errors.email}</p>}
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="book-notes">{t("bookPage.notes")}</Label>
                  <Textarea id="book-notes" maxLength={1000} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={t("bookPage.notesPlaceholder")} className="min-h-[80px]" />
                </div>
                {/* Left empty by people; filled in by automated senders. */}
                <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={website} onChange={(e) => setWebsite(e.target.value)} className="hidden" />
              </div>
            </section>

            <section aria-labelledby="book-summary">
              <Card className="bg-card border-border">
                <CardContent className="p-6">
                  <h2 id="book-summary" className="text-2xl font-bold text-foreground mb-3">{t("bookPage.summaryTitle")}</h2>
                  {offer && date && time ? (
                    <dl className="mb-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-foreground">
                      <dt className="text-muted-foreground">{t("bookPage.labelService")}</dt><dd>{offerName(offer)}</dd>
                      <dt className="text-muted-foreground">{t("bookPage.labelDay")}</dt><dd>{longDate}</dd>
                      <dt className="text-muted-foreground">{t("bookPage.labelTime")}</dt><dd>{time}</dd>
                      <dt className="text-muted-foreground">{t("bookPage.price")}</dt><dd className="font-semibold text-primary">{formatPrice(offer.eur)}</dd>
                    </dl>
                  ) : (
                    <p className="mb-4 text-muted-foreground">{t("bookPage.summaryEmpty")}</p>
                  )}
                  <p className="text-sm text-muted-foreground mb-2">{t("bookPage.payNote")}</p>
                  <p className="text-sm text-muted-foreground mb-4">{t("checkout.feeNote")}</p>
                  <p className="text-sm text-muted-foreground mb-4">
                    {t("bookPage.consentBefore")}{" "}
                    <Link to="/privacy" className="text-primary underline underline-offset-2">{t("bookPage.consentLink")}</Link>.
                  </p>
                  <PaymentLinkNotice url={payLink} />
                  <Button type="submit" size="lg" disabled={pay.isPending || !!payLink}>
                    {pay.isPending ? t("bookPage.submitting") : t("bookPage.submit")}
                  </Button>
                </CardContent>
              </Card>
            </section>
          </form>

          <section className="mt-12">
            <h2 className="text-2xl font-bold text-foreground mb-3">{t("bookPage.infoTitle")}</h2>
            <ul className="list-disc pl-5 text-muted-foreground leading-relaxed space-y-2">
              {(Array.isArray(infoItems) ? (infoItems as string[]) : []).map((item) => <li key={item}>{item}</li>)}
            </ul>
          </section>

          <section className="mt-8">
            <h2 className="text-2xl font-bold text-foreground mb-3">{t("bookPage.whereTitle")}</h2>
            <address className="not-italic text-muted-foreground leading-relaxed mb-3">
              Valorform<br />
              {t("footer.address.line1")}<br />
              {t("footer.address.line2")}
            </address>
            <p className="text-muted-foreground leading-relaxed">{t("businessHours.weekday")}</p>
            <p className="text-muted-foreground leading-relaxed">{t("businessHours.saturday")}</p>
            <p className="text-muted-foreground leading-relaxed">{t("businessHours.appointment")}</p>
            <p className="mt-3">
              <Link to="/contact" className="text-primary font-semibold underline underline-offset-4">{t("contactPage.navLabel")}</Link>
            </p>
          </section>
        </div>
      </main>
      <Footer />
      <ScrollToTop />
    </div>
  );
}

import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, CheckCircle2, AlertCircle, MailX, Settings2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useToast } from "@/hooks/use-toast";

const FN_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/newsletter-manage`;
const HEADERS = {
  "Content-Type": "application/json",
  apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string,
  Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string}`,
};

const ALL: ("nutrition" | "performance" | "psychology")[] = ["nutrition", "performance", "psychology"];
type Topic = (typeof ALL)[number];

type Loaded = { email: string; topics: Topic[]; unsubscribed: boolean; confirmed: boolean };

const ManageNewsletter = () => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";
  const initialAction = params.get("action");
  const [state, setState] = useState<
    | { kind: "loading" }
    | { kind: "invalid" }
    | { kind: "inactive" }
    | { kind: "loaded"; data: Loaded }
    | { kind: "saving"; data: Loaded }
    | { kind: "done"; data: Loaded; unsubscribed: boolean; confirmed?: boolean }
    | { kind: "error"; msg: string }
  >({ kind: "loading" });

  useEffect(() => {
    if (!token) { setState({ kind: "invalid" }); return; }
    (async () => {
      try {
        const res = await fetch(`${FN_URL}?token=${encodeURIComponent(token)}`, { headers: HEADERS });
        const data = await res.json();
        if (res.status === 409 && data?.error === "subscription_inactive") {
          return setState({ kind: "inactive" });
        }
        if (!res.ok) return setState({ kind: "invalid" });
        setState({ kind: "loaded", data: { email: data.email, topics: data.topics ?? [], unsubscribed: !!data.unsubscribed, confirmed: data.confirmed !== false } });
      } catch {
        setState({ kind: "error", msg: "Could not reach the server." });
      }
    })();
  }, [token]);

  // Deep link `?action=unsubscribe` auto-confirms unsubscribe on load.
  useEffect(() => {
    if (initialAction === "unsubscribe" && state.kind === "loaded" && !state.data.unsubscribed) {
      void unsubscribe();
    }
    // Deep link `?action=confirm` (from the welcome email) confirms the address.
    if (initialAction === "confirm" && state.kind === "loaded" && !state.data.unsubscribed && !state.data.confirmed) {
      void confirmSubscription();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.kind]);

  const toggle = (topic: Topic) => {
    if (state.kind !== "loaded" || state.data.unsubscribed) return;
    const has = state.data.topics.includes(topic);
    const next = has ? state.data.topics.filter((x) => x !== topic) : [...state.data.topics, topic];
    setState({ kind: "loaded", data: { ...state.data, topics: next } });
  };

  const save = async () => {
    if (state.kind !== "loaded" || state.data.unsubscribed) return;
    if (state.data.topics.length === 0) {
      toast({ title: t("newsletter.topics.atLeastOne", "Select at least one topic"), variant: "destructive" });
      return;
    }
    setState({ kind: "saving", data: state.data });
    try {
      const res = await fetch(FN_URL, {
        method: "POST", headers: HEADERS,
        body: JSON.stringify({ token, topics: state.data.topics }),
      });
      const data = await res.json();
      if (res.status === 409 && data?.error === "subscription_inactive") {
        setState({ kind: "inactive" });
        return;
      }
      if (!res.ok) throw new Error(data?.error ?? "save_failed");
      setState({ kind: "done", data: { ...state.data, unsubscribed: false }, unsubscribed: false });
    } catch (e) {
      setState({ kind: "error", msg: (e as Error).message });
    }
  };

  const confirmSubscription = async () => {
    if (state.kind !== "loaded" || state.data.unsubscribed) return;
    setState({ kind: "saving", data: state.data });
    try {
      const res = await fetch(FN_URL, {
        method: "POST", headers: HEADERS,
        body: JSON.stringify({ token, confirm: true }),
      });
      const data = await res.json();
      if (res.status === 409 && data?.error === "subscription_inactive") {
        setState({ kind: "inactive" });
        return;
      }
      if (!res.ok) throw new Error(data?.error ?? "confirm_failed");
      setState({ kind: "done", data: { ...state.data, confirmed: true }, unsubscribed: false, confirmed: true });
    } catch (e) {
      setState({ kind: "error", msg: (e as Error).message });
    }
  };

  const unsubscribe = async () => {
    if (state.kind !== "loaded") return;
    setState({ kind: "saving", data: state.data });
    try {
      const res = await fetch(FN_URL, {
        method: "POST", headers: HEADERS,
        body: JSON.stringify({ token, unsubscribe: true }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? "unsubscribe_failed");
      setState({ kind: "inactive" });
    } catch (e) {
      setState({ kind: "error", msg: (e as Error).message });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main id="main-content">
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-xl">
          <Card className="bg-card border-border">
            <CardContent className="p-8">
              {state.kind === "loading" && (
                <div className="text-center">
                  <Loader2 className="w-8 h-8 mx-auto animate-spin text-primary" />
                  <p className="mt-4 text-muted-foreground">Loading…</p>
                </div>
              )}

              {(state.kind === "loaded" || state.kind === "saving") && (
                <>
                  <div className="text-center mb-6">
                    <Settings2 className="w-10 h-10 mx-auto text-primary mb-2" />
                    <h1 className="text-2xl font-bold text-foreground">Manage your newsletter</h1>
                    <p className="text-sm text-muted-foreground mt-1">{state.data.email}</p>
                  </div>
                  {!state.data.confirmed && !state.data.unsubscribed && (
                    <div className="mb-4 rounded-md border border-primary/40 bg-primary/10 p-3 text-sm text-foreground text-center">
                      <p className="mb-3">{t("newsletter.confirm.pending")}</p>
                      <Button onClick={confirmSubscription} disabled={state.kind === "saving"} size="sm">
                        {t("newsletter.confirm.button")}
                      </Button>
                    </div>
                  )}
                  {state.data.unsubscribed && (
                    <div className="mb-4 rounded-md border border-border bg-muted/40 p-3 text-sm text-muted-foreground text-center">
                      {t("newsletter.inactive")}
                    </div>
                  )}
                  <p className="text-sm font-semibold text-foreground mb-2">
                    {t("newsletter.topics.chooseTopics", "Choose your topics")}
                  </p>
                  <div className="flex flex-col gap-2 mb-6">
                    {ALL.map((topic) => (
                      <label key={topic} className="flex items-center gap-3 text-sm cursor-pointer">
                        <input
                          type="checkbox"
                          checked={state.data.topics.includes(topic)}
                          onChange={() => toggle(topic)}
                          className="h-4 w-4 accent-primary"
                          disabled={state.kind === "saving" || state.data.unsubscribed}
                        />
                        <span>{t(`newsletter.topics.${topic}`)}</span>
                      </label>
                    ))}
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Button onClick={save} disabled={state.kind === "saving" || state.data.unsubscribed} className="flex-1">
                      {state.kind === "saving" ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                      Save changes
                    </Button>
                    <Button onClick={unsubscribe} disabled={state.kind === "saving" || state.data.unsubscribed} variant="outline" className="flex-1">
                      <MailX className="w-4 h-4 mr-2" /> Unsubscribe
                    </Button>
                  </div>
                </>
              )}

              {state.kind === "inactive" && (
                <div className="text-center">
                  <CheckCircle2 className="w-12 h-12 mx-auto text-primary mb-4" />
                  <h1 className="text-2xl font-bold text-foreground">{t("newsletter.inactive")}</h1>
                </div>
              )}

              {state.kind === "done" && (
                <div className="text-center">
                  <CheckCircle2 className="w-12 h-12 mx-auto text-green-500 mb-4" />
                  <h1 className="text-2xl font-bold text-foreground mb-2">
                    {state.confirmed ? t("newsletter.confirm.title") : state.unsubscribed ? "You've been unsubscribed" : "Preferences saved"}
                  </h1>
                  <p className="text-muted-foreground">
                    {state.confirmed
                      ? t("newsletter.confirm.desc")
                      : state.unsubscribed
                      ? "You will no longer receive the daily newsletter."
                      : "Your new topic selection takes effect for the next daily email."}
                  </p>
                </div>
              )}

              {(state.kind === "invalid" || state.kind === "error") && (
                <div className="text-center">
                  <AlertCircle className="w-12 h-12 mx-auto text-destructive mb-4" />
                  <h1 className="text-2xl font-bold text-foreground mb-2">Link not valid</h1>
                  <p className="text-muted-foreground">
                    {state.kind === "error" ? state.msg : "Your manage link is invalid or expired."}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
      </main>
      <Footer />
    </div>
  );
};

export default ManageNewsletter;

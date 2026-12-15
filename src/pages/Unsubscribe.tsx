import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, CheckCircle2, AlertCircle, MailX } from "lucide-react";

const FN_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/handle-email-unsubscribe`;

type State =
  | { kind: "loading" }
  | { kind: "ready" }
  | { kind: "already" }
  | { kind: "invalid" }
  | { kind: "submitting" }
  | { kind: "done" }
  | { kind: "error"; msg: string };

const Unsubscribe = () => {
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";
  const [state, setState] = useState<State>({ kind: "loading" });

  useEffect(() => {
    if (!token) { setState({ kind: "invalid" }); return; }
    (async () => {
      try {
        const res = await fetch(`${FN_URL}?token=${encodeURIComponent(token)}`, {
          headers: { apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY },
        });
        const data = await res.json();
        if (res.status === 404) return setState({ kind: "invalid" });
        if (data?.reason === "already_unsubscribed") return setState({ kind: "already" });
        if (data?.valid) return setState({ kind: "ready" });
        setState({ kind: "invalid" });
      } catch {
        setState({ kind: "error", msg: "Could not reach the server." });
      }
    })();
  }, [token]);

  const confirm = async () => {
    setState({ kind: "submitting" });
    try {
      const res = await fetch(FN_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY },
        body: JSON.stringify({ token }),
      });
      const data = await res.json();
      if (data?.success) setState({ kind: "done" });
      else if (data?.reason === "already_unsubscribed") setState({ kind: "already" });
      else setState({ kind: "error", msg: data?.error || "Unsubscribe failed" });
    } catch {
      setState({ kind: "error", msg: "Network error" });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main id="main-content">
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-xl">
          <Card className="bg-card border-border">
            <CardContent className="p-8 text-center">
              {state.kind === "loading" && <><Loader2 className="w-8 h-8 mx-auto animate-spin text-primary" /><p className="mt-4 text-muted-foreground">Checking your link…</p></>}
              {state.kind === "ready" && (
                <>
                  <MailX className="w-12 h-12 mx-auto text-primary mb-4" />
                  <h1 className="text-2xl font-bold text-foreground mb-2">Unsubscribe from optional emails?</h1>
                  <p className="text-muted-foreground mb-2">You'll stop receiving newsletters, reminders, and announcements.</p>
                  <p className="text-xs text-muted-foreground mb-6">Payment receipts and account-security emails will keep arriving — these are required by law.</p>
                  <Button onClick={confirm} size="lg" className="shadow-accent-glow">Confirm unsubscribe</Button>
                </>
              )}
              {state.kind === "submitting" && <><Loader2 className="w-8 h-8 mx-auto animate-spin text-primary" /><p className="mt-4 text-muted-foreground">Processing…</p></>}
              {state.kind === "done" && (
                <>
                  <CheckCircle2 className="w-12 h-12 mx-auto text-green-500 mb-4" />
                  <h1 className="text-2xl font-bold text-foreground mb-2">You've been unsubscribed</h1>
                  <p className="text-muted-foreground">We won't send you optional emails anymore.</p>
                </>
              )}
              {state.kind === "already" && (
                <>
                  <CheckCircle2 className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <h1 className="text-2xl font-bold text-foreground mb-2">Already unsubscribed</h1>
                  <p className="text-muted-foreground">This address is no longer receiving optional emails.</p>
                </>
              )}
              {(state.kind === "invalid" || state.kind === "error") && (
                <>
                  <AlertCircle className="w-12 h-12 mx-auto text-destructive mb-4" />
                  <h1 className="text-2xl font-bold text-foreground mb-2">Link not valid</h1>
                  <p className="text-muted-foreground">{state.kind === "error" ? state.msg : "Your unsubscribe link is invalid or expired."}</p>
                </>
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

export default Unsubscribe;

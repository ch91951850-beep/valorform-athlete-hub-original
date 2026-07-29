// customer-portal: creates a Stripe Billing Portal session for the
// authenticated user. Two flows:
//   - "manage"             — full portal (payment method, invoices, cancel)
//   - "switch_subscription" — opens directly on the subscription_update flow
//                              for a specific subscription owned by the user.
// Plan switches use Stripe's default proration on the configured portal
// (set to "Switch at next renewal" / "none" in the Stripe Dashboard portal config).
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0?target=denonext";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const ALLOWED_ORIGINS = [
  "https://xlsfqlezabkohyqoutac.lovableproject.com",
  "https://valorform-athlete-hub.lovable.app",
  "https://valorform.com",
  "https://www.valorform.com",
  "http://localhost:5173",
  "http://localhost:3000",
];

const isAllowedOrigin = (origin: string) =>
  ALLOWED_ORIGINS.includes(origin) ||
  origin.endsWith(".lovableproject.com") ||
  origin.endsWith(".lovable.app");

/** Only allow return URLs on our own origins; otherwise fall back to the default. */
const safeReturnUrl = (candidate: string | undefined, fallback: string) => {
  if (!candidate) return fallback;
  try {
    const u = new URL(candidate);
    if ((u.protocol === "https:" || u.protocol === "http:") && isAllowedOrigin(u.origin)) {
      return u.toString();
    }
  } catch { /* invalid URL */ }
  return fallback;
};

const corsFor = (origin: string | null) => {
  const ok = origin && (ALLOWED_ORIGINS.includes(origin)
    || origin.endsWith(".lovableproject.com")
    || origin.endsWith(".lovable.app"));
  return {
    "Access-Control-Allow-Origin": ok ? origin : ALLOWED_ORIGINS[0],
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };
};

const log = (s: string, d?: unknown) => console.log(`[CUSTOMER-PORTAL] ${s}${d ? ` ${JSON.stringify(d)}` : ""}`);

serve(async (req) => {
  const cors = corsFor(req.headers.get("origin"));
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });

  try {
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");

    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...cors, "Content-Type": "application/json" },
      });
    }

    const supaUrl = Deno.env.get("SUPABASE_URL")!;
    const supaAnon = Deno.env.get("SUPABASE_ANON_KEY")!;
    const userClient = createClient(supaUrl, supaAnon, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData, error: userErr } = await userClient.auth.getUser();
    if (userErr || !userData?.user?.email) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...cors, "Content-Type": "application/json" },
      });
    }
    const user = userData.user;
    const email = user.email!.toLowerCase();

    const body = await req.json().catch(() => ({})) as {
      flow?: "manage" | "switch_subscription";
      subscriptionId?: string;
      returnUrl?: string;
    };
    const flow = body.flow || "manage";

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });

    // Find Stripe customer by email
    const customers = await stripe.customers.list({ email, limit: 1 });
    if (customers.data.length === 0) {
      return new Response(JSON.stringify({ error: "No Stripe customer found for your account. Make a purchase first." }), {
        status: 404, headers: { ...cors, "Content-Type": "application/json" },
      });
    }
    const customerId = customers.data[0].id;
    log("customer found", { customerId, email });

    const reqOrigin = req.headers.get("origin");
    const origin = (reqOrigin && isAllowedOrigin(reqOrigin)) ? reqOrigin : ALLOWED_ORIGINS[2];
    const defaultReturn = `${origin}/dashboard`;
    // Open-redirect guard: only accept a caller-supplied returnUrl on an allowed origin.
    const returnUrl = safeReturnUrl(body.returnUrl, defaultReturn);

    // Build portal session
    const params: Stripe.BillingPortal.SessionCreateParams = {
      customer: customerId,
      return_url: returnUrl,
    };

    if (flow === "switch_subscription" && body.subscriptionId) {
      // Verify ownership: subscription must belong to this customer
      const sub = await stripe.subscriptions.retrieve(body.subscriptionId);
      if (sub.customer !== customerId) {
        return new Response(JSON.stringify({ error: "Subscription does not belong to this customer" }), {
          status: 403, headers: { ...cors, "Content-Type": "application/json" },
        });
      }
      params.flow_data = {
        type: "subscription_update",
        subscription_update: { subscription: body.subscriptionId },
      };
    }

    const session = await stripe.billingPortal.sessions.create(params);
    log("portal session created", { flow, id: session.id });

    return new Response(JSON.stringify({ url: session.url }), {
      headers: { ...cors, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    log("ERROR", { msg });
    const hint = msg.includes("No configuration provided")
      ? " (Open your Stripe Dashboard → Settings → Billing → Customer Portal and click 'Save' to activate the default configuration.)"
      : "";
    return new Response(JSON.stringify({ error: msg + hint }), {
      status: 500,
      headers: { ...corsFor(req.headers.get("origin")), "Content-Type": "application/json" },
    });
  }
});

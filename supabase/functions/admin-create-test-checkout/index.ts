// Admin-only: creates a real €1 Stripe Checkout Session so the operator can
// run an end-to-end self-test (pay → webhook → purchases row → admin + client
// confirmation emails → on-page confirmation card).
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0?target=denonext";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";
import { DEFAULT_ORIGIN, resolveAllowedOrigin } from "../_shared/allowed-origin.ts";

const ADMIN_EMAIL = "admin@valorform.com";

const ALLOWED_ORIGINS = [
  "https://0d050adf-3df2-48ce-9517-90d1204fb5fd.lovableproject.com",
  "https://valorform-athlete-hub.lovable.app",
  "https://valorform.com",
  "https://www.valorform.com",
  "http://localhost:5173",
  "http://localhost:3000",
];
const cors = (origin: string | null) => {
  const ok = !!resolveAllowedOrigin(origin);
  return {
    "Access-Control-Allow-Origin": ok ? origin : ALLOWED_ORIGINS[0],
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };
};

serve(async (req) => {
  const corsHeaders = cors(req.headers.get("origin"));
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const auth = req.headers.get("Authorization");
    if (!auth?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supaUrl = Deno.env.get("SUPABASE_URL")!;
    const supaAnon = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supaService = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) {
      return new Response(JSON.stringify({ error: "STRIPE_SECRET_KEY not configured" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const userClient = createClient(supaUrl, supaAnon, {
      global: { headers: { Authorization: auth } },
    });
    const { data: userData } = await userClient.auth.getUser();
    if (!userData?.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const admin = createClient(supaUrl, supaService, { auth: { persistSession: false } });
    const { data: role } = await admin.from("user_roles")
      .select("role").eq("user_id", userData.user.id).eq("role", "admin").maybeSingle();
    if (!role) {
      return new Response(JSON.stringify({ error: "Admin only" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json().catch(() => ({})) as {
      customerEmail?: string; customerName?: string; customerPhone?: string; retryRunId?: string;
    };
    const customerEmail = body.customerEmail || userData.user.email!;
    const customerName = body.customerName || "Admin Self-Test";
    const customerPhone = body.customerPhone || "+49 170 0000000";

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-09-30.clover" });

    const origin = resolveAllowedOrigin(req.headers.get("origin")) ?? DEFAULT_ORIGIN;
    const stamp = Date.now();
    const selfTestRunId = body.retryRunId && /^selftest_[A-Za-z0-9_-]{8,80}$/.test(body.retryRunId)
      ? body.retryRunId
      : `selftest_${userData.user.id.slice(0, 8)}_${stamp}`;
    const idempotencyKey = `admin-test-checkout-${selfTestRunId}-${stamp}`;

    // Subtotal of €1.00 — below the €5 fee-waiver threshold, so no Stripe fee
    // is added to the customer. Use price_data for a one-off, no catalog needed.
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      customer_email: customerEmail,
      payment_intent_data: {
        receipt_email: ADMIN_EMAIL,
        metadata: {
          source: "admin-self-test",
          self_test_run_id: selfTestRunId,
          admin_user_id: userData.user.id,
          customer_email: customerEmail,
          customer_name: customerName,
          customer_phone: customerPhone,
        },
      },
      line_items: [{
        quantity: 1,
        price_data: {
          currency: "eur",
          unit_amount: 100,
          product_data: {
            name: "Admin self-test (€1 confirmation flow check)",
            description: "Triggers end-to-end purchase, webhook, and confirmation emails. Refund manually if needed.",
          },
        },
      }],
      metadata: {
        source: "admin-self-test",
        self_test_run_id: selfTestRunId,
        admin_user_id: userData.user.id,
        customer_name: customerName,
        customer_phone: customerPhone,
      },
      success_url: `${origin}/payment-success?session_id={CHECKOUT_SESSION_ID}&email=${encodeURIComponent(customerEmail)}`,
      cancel_url: `${origin}/admin?selftest=cancelled`,
    }, { idempotencyKey });

    await admin.from("purchase_audit_log").insert({
      stripe_session_id: session.id,
      stage: "admin_test_checkout_created",
      status: "ok",
      message: "€1 self-test checkout session created",
      context: {
        clicked_by_user_id: userData.user.id,
        clicked_by_email: userData.user.email,
        customerEmail, customerName, customerPhone,
        session_url: session.url,
      },
      idempotency_key: idempotencyKey,
      self_test_run_id: selfTestRunId,
    });

    return new Response(JSON.stringify({
      ok: true,
      sessionId: session.id,
      url: session.url,
      idempotencyKey,
      selfTestRunId,
    }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("[admin-create-test-checkout]", err);
    return new Response(JSON.stringify({ error: err instanceof Error ? err.message : String(err) }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

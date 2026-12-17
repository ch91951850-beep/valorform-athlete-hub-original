// Admin-only: triggers a sample purchase-receipt-admin email so the operator
// can verify the confirmation flow (subject, customer phone + email, items, total).
// Requires the caller to be authenticated AND have the 'admin' role.
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const ALLOWED_ORIGINS = [
  "https://0d050adf-3df2-48ce-9517-90d1204fb5fd.lovableproject.com",
  "https://valorform-athlete-hub.lovable.app",
  "https://valorform.com",
  "https://www.valorform.com",
  "http://localhost:5173",
  "http://localhost:3000",
];

const cors = (origin: string | null) => {
  const ok = origin && (ALLOWED_ORIGINS.includes(origin)
    || origin.endsWith(".lovableproject.com")
    || origin.endsWith(".lovable.app"));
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
      customerEmail?: string; customerName?: string; customerPhone?: string;
    };

    const stamp = Date.now();
    const sendUrl = `${supaUrl}/functions/v1/send-transactional-email`;
    const payload = {
      templateName: "purchase-receipt-admin",
      recipientEmail: "emailcheck@valorform.com",
      idempotencyKey: `admin-receipt-test-${stamp}`,
      templateData: {
        customerEmail: body.customerEmail || "test.client@example.com",
        customerName: body.customerName || "Test Client (manual verification)",
        customerPhone: body.customerPhone || "+49 170 1234567",
        items: [{ name: "VO2 Max Test", price: "€149.00", quantity: 1, duration: "1 session" }],
        total: "€149.00",
        currency: "EUR",
        billingMode: "payment",
        stripeSessionId: `cs_test_admin_verify_${stamp}`,
        serviceLocation: "munich",
        displayId: `T${String(stamp).slice(-5)}`,
        orderDate: new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }),
      },
    };
    const resp = await fetch(sendUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${supaService}`,
        "apikey": supaService,
      },
      body: JSON.stringify(payload),
    });
    const text = await resp.text();

    // Audit: record who clicked, what inputs were used, and the send outcome.
    await admin.from("purchase_audit_log").insert({
      stage: "admin_test_receipt",
      status: resp.ok ? "ok" : "failed",
      message: resp.ok ? "Test confirmation email dispatched" : `HTTP ${resp.status}`,
      context: {
        clicked_by_user_id: userData.user.id,
        clicked_by_email: userData.user.email,
        inputs: {
          customerName: payload.templateData.customerName,
          customerEmail: payload.templateData.customerEmail,
          customerPhone: payload.templateData.customerPhone,
        },
        idempotency_key: payload.idempotencyKey,
        response_status: resp.status,
        response_body: text.slice(0, 1000),
      },
    });

    return new Response(JSON.stringify({ ok: resp.ok, status: resp.status, response: text.slice(0, 2000), idempotencyKey: payload.idempotencyKey }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err instanceof Error ? err.message : String(err) }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

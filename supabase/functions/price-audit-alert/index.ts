// Records a price-mismatch alert row and emails the admin.
// Called by the AdminPriceAudit page when the latest audit
// detects one or more mismatches.

import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface MismatchRow {
  priceId: string;
  label: string;
  intendedCents: number;
  liveCents: number | null;
  liveCurrency: string | null;
  error?: string | null;
}

interface Body {
  mismatches: MismatchRow[];
  adminEmail?: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const supabaseAnon = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
    );
    const token = req.headers.get("Authorization")?.replace("Bearer ", "") ?? "";
    const { data: userData } = await supabaseAnon.auth.getUser(token);
    const user = userData.user;
    if (!user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const admin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );
    const { data: role } = await admin
      .from("user_roles").select("role").eq("user_id", user.id).eq("role", "admin").maybeSingle();
    if (!role) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = (await req.json()) as Body;
    const mismatches = Array.isArray(body.mismatches) ? body.mismatches : [];
    if (mismatches.length === 0) {
      return new Response(JSON.stringify({ ok: true, inserted: 0, emailed: false }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const detectedAt = new Date().toISOString();
    const rows = mismatches.map((m) => ({
      detected_at: detectedAt,
      price_id: m.priceId,
      label: m.label,
      intended_cents: m.intendedCents,
      live_cents: m.liveCents,
      live_currency: m.liveCurrency,
      error_message: m.error ?? null,
      acknowledged: false,
    }));
    const { error: insertErr } = await admin.from("price_audit_alerts").insert(rows);
    if (insertErr) console.error("insert price_audit_alerts failed", insertErr);

    const adminEmail = body.adminEmail || "startupidea2026@gmail.com";
    let emailed = false;
    try {
      const { error: emailErr } = await admin.functions.invoke("send-transactional-email", {
        body: {
          templateName: "payment-methods-alert",
          recipientEmail: adminEmail,
          idempotencyKey: `price-audit-${detectedAt}`,
          templateData: {
            subject: `⚠️ ${mismatches.length} Stripe price mismatch${mismatches.length > 1 ? "es" : ""} detected`,
            heading: "Stripe price audit mismatch",
            body: mismatches
              .map(
                (m) =>
                  `• ${m.label} (${m.priceId}): intended ${(m.intendedCents / 100).toFixed(2)} EUR — live ${
                    m.liveCents != null ? (m.liveCents / 100).toFixed(2) : "?"
                  } ${(m.liveCurrency ?? "").toUpperCase()}${m.error ? ` — error: ${m.error}` : ""}`,
              )
              .join("\n"),
          },
        },
      });
      emailed = !emailErr;
      if (emailErr) console.error("send-transactional-email failed", emailErr);
    } catch (e) {
      console.error("email invoke failed", e);
    }

    return new Response(JSON.stringify({ ok: true, inserted: rows.length, emailed }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : String(e) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});

// Records a price-mismatch alert row and emails the admin.
// Called by the AdminPriceAudit page when the latest audit
// detects one or more mismatches.

import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import Stripe from "https://esm.sh/stripe@18.5.0?target=denonext";
import { z } from "https://esm.sh/zod@3.25.76";
import { INTENDED_PRICE_AMOUNTS_EUR } from "../_shared/intended-prices.ts";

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

const BodySchema = z.object({
  priceIds: z.array(z.string().regex(/^price_[A-Za-z0-9]+$/)).min(1).max(100),
}).strict();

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

    const parsed = BodySchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success || parsed.data.priceIds.some((id) => !Object.hasOwn(INTENDED_PRICE_AMOUNTS_EUR, id))) {
      return new Response(JSON.stringify({ error: "Invalid price audit request" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    // Neither the recipient nor the mismatch wording comes from the browser.
    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") ?? "", { apiVersion: "2025-08-27.basil" });
    const checked = await Promise.all([...new Set(parsed.data.priceIds)].map(async (priceId): Promise<MismatchRow | null> => {
      const intended = INTENDED_PRICE_AMOUNTS_EUR[priceId];
      try {
        const price = await stripe.prices.retrieve(priceId);
        if (price.unit_amount === intended.amount && price.currency === "eur") return null;
        return { priceId, label: intended.label, intendedCents: intended.amount,
          liveCents: price.unit_amount, liveCurrency: price.currency, error: null };
      } catch {
        return { priceId, label: intended.label, intendedCents: intended.amount,
          liveCents: null, liveCurrency: null, error: "Price could not be verified" };
      }
    }));
    const mismatches = checked.filter((row): row is MismatchRow => row !== null);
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
    if (insertErr) {
      return new Response(JSON.stringify({ error: "Unable to record price audit" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const adminEmail = "failed@valorform.com";
    let emailed = false;
    try {
      const { error: emailErr } = await admin.functions.invoke("send-transactional-email", {
        body: {
          templateName: "payment-methods-alert",
          recipientEmail: adminEmail,
          idempotencyKey: `price-audit-${detectedAt}`,
          templateData: {
            mode: "price audit",
            disabled: mismatches.map((m) => ({
              method: m.label, enabled: false,
              detail: `${m.priceId}: intended ${(m.intendedCents / 100).toFixed(2)} EUR — live ${
                m.liveCents != null ? (m.liveCents / 100).toFixed(2) : "?"
              } ${(m.liveCurrency ?? "").toUpperCase()}${m.error ? ` — ${m.error}` : ""}`,
            })),
          },
        },
      });
      emailed = !emailErr;
      if (emailErr) console.error("Price audit email dispatch failed");
    } catch (e) {
      console.error("Price audit email dispatch failed");
    }

    return new Response(JSON.stringify({ ok: true, inserted: rows.length, emailed }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(
      JSON.stringify({ error: "Unable to complete price audit" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});

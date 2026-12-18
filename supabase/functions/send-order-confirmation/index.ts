// Order confirmation sent from the thank-you page. The browser sends only the
// checkout id; items, quantities, amounts and the recipient are read from the
// paid Stripe order, and only the buyer of that order may request it.
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import Stripe from "https://esm.sh/stripe@18.5.0?target=denonext";
import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "https://esm.sh/zod@3.25.76";
import { orderConfirmation, normalizeLang, dateLocale } from "../_shared/email-i18n.ts";
import { DEFAULT_ORIGIN, resolveAllowedOrigin } from "../_shared/allowed-origin.ts";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
const ADMIN_EMAIL = "admin@valorform.com";

const BodySchema = z.object({
  sessionId: z.string().regex(/^cs_[A-Za-z0-9_]+$/).max(255),
  language: z.string().max(10).optional(),
}).strict();

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

const getCorsHeaders = (origin: string | null) => ({
  "Access-Control-Allow-Origin": resolveAllowedOrigin(origin) ?? DEFAULT_ORIGIN,
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
});

// Never log addresses or order contents — step names and counts only.
const logStep = (step: string, details?: Record<string, unknown>) => {
  console.log(`[SEND-ORDER-CONFIRMATION] ${step}${details ? ` - ${JSON.stringify(details)}` : ''}`);
};

const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

const handler = async (req: Request): Promise<Response> => {
  const corsHeaders = getCorsHeaders(req.headers.get("origin"));
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
    status, headers: { "Content-Type": "application/json", ...corsHeaders },
  });

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supaUrl = Deno.env.get("SUPABASE_URL")!;
    const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
    const userClient = createClient(supaUrl, Deno.env.get("SUPABASE_ANON_KEY")!, { auth: { persistSession: false } });
    const { data: userData, error: userError } = await userClient.auth.getUser(token);
    const caller = userData?.user;
    if (userError || !caller) return json({ error: "Unauthorized" }, 401);

    const parsed = BodySchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return json({ error: "Invalid request" }, 400);
    const { sessionId } = parsed.data;
    const lang = normalizeLang(parsed.data.language);
    const t = orderConfirmation[lang];

    // Ownership comes first: no Stripe read, write or email for anyone else.
    const admin = createClient(supaUrl, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
    const { data: purchase, error: purchaseError } = await admin.from("purchases")
      .select("user_id, user_email").eq("stripe_session_id", sessionId).maybeSingle();
    const ownsPurchase = !!purchase && (purchase.user_id
      ? purchase.user_id === caller.id
      : !!caller.email && purchase.user_email?.toLowerCase() === caller.email.toLowerCase());
    if (purchaseError || !ownsPurchase) return json({ error: "Forbidden" }, 403);

    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY")!, { apiVersion: "2025-08-27.basil" });
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.payment_status !== "paid") return json({ success: false, reason: "not_paid" });
    const lineItems = await stripe.checkout.sessions.listLineItems(sessionId, { limit: 100 });

    // Everything shown in the email is what Stripe charged.
    const currency = (session.currency ?? "eur").toUpperCase();
    const money = (minor: number) => new Intl.NumberFormat(dateLocale(lang), { style: "currency", currency }).format(minor / 100);
    const items = lineItems.data.map((li) => ({
      name: String(li.description || "Item").slice(0, 200),
      quantity: li.quantity ?? 1,
      price: money(li.amount_total ?? 0),
    }));
    const total = money(session.amount_total ?? 0);
    const customerEmail = (session.customer_details?.email || purchase.user_email || caller.email || "").trim().toLowerCase();
    const order = { items, total, email: customerEmail };
    logStep("Order verified", { itemCount: items.length, lang });

    if (customerEmail.length > 254 || !emailRegex.test(customerEmail) || items.length === 0) {
      return json({ success: false, reason: "incomplete_order", order });
    }

    // One confirmation per paid order, however often the page is opened.
    const { error: claimError } = await admin.from("processed_webhooks")
      .insert({ event_id: `order-confirmation-${sessionId}`, event_type: "order_confirmation" });
    if (claimError) {
      if (claimError.code === "23505") return json({ success: true, duplicate: true, order });
      return json({ error: "Unable to confirm order" }, 500);
    }

    const sanitizedEmail = customerEmail;
    const sanitizedName = escapeHtml(String(session.customer_details?.name || "").trim().slice(0, 100));
    const formattedDate = new Date((session.created ?? Date.now() / 1000) * 1000).toLocaleDateString(dateLocale(lang), {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });

    const itemsHtml = items.map(item => `
      <tr>
        <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">
          <strong>${escapeHtml(item.name)}</strong>
        </td>
        <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: center;">${Number(item.quantity)}</td>
        <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: right; font-weight: 600;">${escapeHtml(item.price)}</td>
      </tr>
    `).join('');

    const sanitizedTotal = escapeHtml(total);

    const emailHtml = `
      <!DOCTYPE html>
      <html lang="${lang}">
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f3f4f6;">
        <div style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
          <div style="background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); border-radius: 16px 16px 0 0; padding: 40px; text-align: center;">
            <h1 style="color: #ffffff; margin: 0; font-size: 28px;">${t.heading} 🎉</h1>
            <p style="color: #94a3b8; margin: 10px 0 0 0; font-size: 16px;">${t.subheading}</p>
          </div>

          <div style="background-color: #ffffff; padding: 40px; border-radius: 0 0 16px 16px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
            <p style="color: #374151; font-size: 16px; line-height: 1.6;">
              ${t.hi(sanitizedName)}
            </p>
            <p style="color: #374151; font-size: 16px; line-height: 1.6;">
              ${t.intro}
            </p>

            <div style="background-color: #f9fafb; border-radius: 12px; padding: 20px; margin: 24px 0;">
              <p style="color: #6b7280; font-size: 14px; margin: 0 0 8px 0;">${t.orderDate}</p>
              <p style="color: #111827; font-size: 16px; font-weight: 600; margin: 0;">${formattedDate}</p>
            </div>

            <table style="width: 100%; border-collapse: collapse; margin: 24px 0;">
              <thead>
                <tr style="background-color: #f9fafb;">
                  <th style="padding: 12px; text-align: left; font-weight: 600; color: #374151; border-bottom: 2px solid #e5e7eb;">${t.cols.item}</th>
                  <th style="padding: 12px; text-align: center; font-weight: 600; color: #374151; border-bottom: 2px solid #e5e7eb;">${t.cols.qty}</th>
                  <th style="padding: 12px; text-align: right; font-weight: 600; color: #374151; border-bottom: 2px solid #e5e7eb;">${t.cols.price}</th>
                </tr>
              </thead>
              <tbody>
                ${itemsHtml}
              </tbody>
              <tfoot>
                <tr>
                  <td colspan="2" style="padding: 16px 12px; text-align: right; font-weight: 700; font-size: 18px; color: #111827;">${t.cols.total}</td>
                  <td style="padding: 16px 12px; text-align: right; font-weight: 700; font-size: 18px; color: #059669;">${sanitizedTotal}</td>
                </tr>
              </tfoot>
            </table>

            <div style="background: linear-gradient(135deg, #059669 0%, #047857 100%); border-radius: 12px; padding: 24px; text-align: center; margin-top: 24px;">
              <p style="color: #ffffff; font-size: 16px; margin: 0; font-weight: 600;">${t.nextTitle}</p>
              <p style="color: #d1fae5; font-size: 14px; margin: 10px 0 0 0;">${t.nextBody}</p>
            </div>

            <p style="color: #6b7280; font-size: 14px; line-height: 1.6; margin-top: 32px; text-align: center;">
              ${t.contact}
            </p>
          </div>

          <p style="color: #9ca3af; font-size: 12px; text-align: center; margin-top: 24px;">
            © ${new Date().getFullYear()} Valorform. ${t.rights}
          </p>
        </div>
      </body>
      </html>
    `;

    // Send to customer
    await resend.emails.send({
      from: "Valorform <onboarding@resend.dev>",
      to: [sanitizedEmail],
      subject: t.subject,
      html: emailHtml,
    });

    logStep("Customer email sent");

    // Send admin notification with purchase details
    await resend.emails.send({
      from: "Valorform Orders <onboarding@resend.dev>",
      to: [ADMIN_EMAIL],
      subject: `New Purchase from ${sanitizedName || sanitizedEmail} - Valorform`,
      html: `
        <!DOCTYPE html>
        <html>
        <head><meta charset="utf-8"></head>
        <body style="margin:0;padding:0;font-family:Arial,sans-serif;background:#f3f4f6;">
          <div style="max-width:600px;margin:0 auto;padding:40px 20px;">
            <div style="background:#1a1a2e;border-radius:12px 12px 0 0;padding:30px;text-align:center;">
              <h1 style="color:#fff;margin:0;font-size:24px;">New Purchase Alert 🛒</h1>
            </div>
            <div style="background:#fff;padding:30px;border-radius:0 0 12px 12px;">
              <p><strong>Customer:</strong> ${sanitizedName || 'N/A'}</p>
              <p><strong>Email:</strong> ${escapeHtml(sanitizedEmail)}</p>
              <p><strong>Date:</strong> ${formattedDate}</p>
              <table style="width:100%;border-collapse:collapse;margin:20px 0;">
                <thead>
                  <tr style="background:#f9fafb;">
                    <th style="padding:10px;text-align:left;border-bottom:2px solid #e5e7eb;">Item</th>
                    <th style="padding:10px;text-align:center;border-bottom:2px solid #e5e7eb;">Qty</th>
                    <th style="padding:10px;text-align:right;border-bottom:2px solid #e5e7eb;">Price</th>
                  </tr>
                </thead>
                <tbody>${itemsHtml}</tbody>
              </table>
              <p style="text-align:right;font-size:18px;font-weight:bold;color:#059669;">Total: ${sanitizedTotal}</p>
              <p style="color:#6b7280;font-size:14px;margin-top:20px;">Please follow up with this client within 24 hours to schedule their first session.</p>
            </div>
          </div>
        </body>
        </html>
      `,
    });

    logStep("Admin notification sent");

    return json({ success: true, order });
  } catch (error: unknown) {
    logStep("ERROR", { message: error instanceof Error ? error.message : String(error) });
    return json({ error: "Failed to send order confirmation" }, 500);
  }
};

serve(handler);

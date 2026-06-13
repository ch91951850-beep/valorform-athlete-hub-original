import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";
import { orderConfirmation, normalizeLang, dateLocale } from "../_shared/email-i18n.ts";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const ADMIN_EMAIL = "startupidea2026@gmail.com";

// Comprehensive HTML escape function
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

// Allowed origins for CORS
const ALLOWED_ORIGINS = [
  'https://xlsfqlezabkohyqoutac.lovableproject.com',
  'http://localhost:5173',
  'http://localhost:3000',
];

// Helper to get CORS headers based on origin
const getCorsHeaders = (origin: string | null) => {
  const isAllowed = origin && ALLOWED_ORIGINS.some(allowed => 
    origin === allowed || origin.endsWith('.lovableproject.com') || origin.endsWith('.lovable.app')
  );
  return {
    "Access-Control-Allow-Origin": isAllowed ? origin : ALLOWED_ORIGINS[0],
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  };
};

// Helper to mask email for logging
const maskEmail = (email: string): string => {
  if (!email || !email.includes("@")) return "[invalid]";
  return email.replace(/(.{2})(.*)(@.*)/, "$1***$3");
};

const logStep = (step: string, details?: Record<string, unknown>) => {
  // Only log non-sensitive information
  const safeDetails = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[SEND-ORDER-CONFIRMATION] ${step}${safeDetails}`);
};

// Email validation regex
const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

interface OrderItem {
  name: string;
  price: string;
  duration?: string;
  quantity: number;
}

interface OrderConfirmationRequest {
  customerEmail: string;
  customerName?: string;
  items: OrderItem[];
  total: string;
  orderDate?: string;
  language?: string;
}

const handler = async (req: Request): Promise<Response> => {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // Require authenticated user (prevents abuse of order/admin email)
  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
  let callerEmail: string | undefined;
  {
    const token = authHeader.replace("Bearer ", "");
    const sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { global: { headers: { Authorization: authHeader } } });
    const { data, error } = await sb.auth.getClaims(token);
    callerEmail = data?.claims?.email as string | undefined;
    if (error || !data?.claims?.sub || !callerEmail) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }
  }

  try {
    logStep("Function started");

    const { customerName, items, total, orderDate, language }: OrderConfirmationRequest = await req.json();
    // Always use the authenticated caller's email — prevents sending fake order
    // confirmations to arbitrary recipients.
    const customerEmail = callerEmail;
    const lang = normalizeLang(language);
    const t = orderConfirmation[lang];
    logStep("Request parsed", { itemCount: items?.length, lang });

    // Validate email format
    if (!customerEmail || typeof customerEmail !== "string" || customerEmail.length > 254 || !emailRegex.test(customerEmail)) {
      logStep("Invalid email format");
      return new Response(
        JSON.stringify({ error: "Invalid email format" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      logStep("Missing items");
      return new Response(
        JSON.stringify({ error: "Missing required fields: items" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Sanitize inputs
    const sanitizedEmail = customerEmail.trim().toLowerCase();
    const sanitizedName = customerName ? escapeHtml(customerName.trim().slice(0, 100)) : '';

    logStep("Sending to", { maskedEmail: maskEmail(sanitizedEmail) });

    const formattedDate = orderDate || new Date().toLocaleDateString(dateLocale(lang), {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });

    const itemsHtml = items.slice(0, 50).map(item => `
      <tr>
        <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">
          <strong>${escapeHtml(String(item.name || '').slice(0, 200))}</strong>
          ${item.duration ? `<br><span style="color: #6b7280; font-size: 14px;">${escapeHtml(String(item.duration).slice(0, 50))}</span>` : ''}
        </td>
        <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: center;">${Math.min(Math.max(1, Number(item.quantity) || 1), 100)}</td>
        <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: right; font-weight: 600;">${escapeHtml(String(item.price || '').slice(0, 20))}</td>
      </tr>
    `).join('');

    const sanitizedTotal = escapeHtml(String(total || '').slice(0, 20));

    const emailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f3f4f6;">
        <div style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
          <div style="background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); border-radius: 16px 16px 0 0; padding: 40px; text-align: center;">
            <h1 style="color: #ffffff; margin: 0; font-size: 28px;">Order Confirmed! 🎉</h1>
            <p style="color: #94a3b8; margin: 10px 0 0 0; font-size: 16px;">Thank you for your purchase</p>
          </div>
          
          <div style="background-color: #ffffff; padding: 40px; border-radius: 0 0 16px 16px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
            <p style="color: #374151; font-size: 16px; line-height: 1.6;">
              Hi${sanitizedName ? ` ${sanitizedName}` : ''},
            </p>
            <p style="color: #374151; font-size: 16px; line-height: 1.6;">
              Your order has been successfully processed. Here's a summary of your purchase:
            </p>
            
            <div style="background-color: #f9fafb; border-radius: 12px; padding: 20px; margin: 24px 0;">
              <p style="color: #6b7280; font-size: 14px; margin: 0 0 8px 0;">Order Date</p>
              <p style="color: #111827; font-size: 16px; font-weight: 600; margin: 0;">${formattedDate}</p>
            </div>
            
            <table style="width: 100%; border-collapse: collapse; margin: 24px 0;">
              <thead>
                <tr style="background-color: #f9fafb;">
                  <th style="padding: 12px; text-align: left; font-weight: 600; color: #374151; border-bottom: 2px solid #e5e7eb;">Item</th>
                  <th style="padding: 12px; text-align: center; font-weight: 600; color: #374151; border-bottom: 2px solid #e5e7eb;">Qty</th>
                  <th style="padding: 12px; text-align: right; font-weight: 600; color: #374151; border-bottom: 2px solid #e5e7eb;">Price</th>
                </tr>
              </thead>
              <tbody>
                ${itemsHtml}
              </tbody>
              <tfoot>
                <tr>
                  <td colspan="2" style="padding: 16px 12px; text-align: right; font-weight: 700; font-size: 18px; color: #111827;">Total</td>
                  <td style="padding: 16px 12px; text-align: right; font-weight: 700; font-size: 18px; color: #059669;">${sanitizedTotal}</td>
                </tr>
              </tfoot>
            </table>
            
            <div style="background: linear-gradient(135deg, #059669 0%, #047857 100%); border-radius: 12px; padding: 24px; text-align: center; margin-top: 24px;">
              <p style="color: #ffffff; font-size: 16px; margin: 0; font-weight: 600;">What's Next?</p>
              <p style="color: #d1fae5; font-size: 14px; margin: 10px 0 0 0;">We'll be in touch within 24 hours to schedule your first session and get you started on your training journey.</p>
            </div>
            
            <p style="color: #6b7280; font-size: 14px; line-height: 1.6; margin-top: 32px; text-align: center;">
              If you have any questions, feel free to reply to this email or contact us directly.
            </p>
          </div>
          
          <p style="color: #9ca3af; font-size: 12px; text-align: center; margin-top: 24px;">
            © ${new Date().getFullYear()} Elite Training. All rights reserved.
          </p>
        </div>
      </body>
      </html>
    `;

    // Send to customer
    const emailResponse = await resend.emails.send({
      from: "Valorform <onboarding@resend.dev>",
      to: [sanitizedEmail],
      subject: "Order Confirmation - Your Training Journey Begins! 🎯",
      html: emailHtml,
    });

    logStep("Customer email sent");

    // Send admin notification with purchase details
    const adminEmailResponse = await resend.emails.send({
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
              <p><strong>Email:</strong> ${sanitizedEmail}</p>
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

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: errorMessage });
    return new Response(
      JSON.stringify({ error: "Failed to send order confirmation" }),
      { status: 500, headers: { "Content-Type": "application/json", ...getCorsHeaders(req.headers.get("origin")) } }
    );
  }
};

serve(handler);

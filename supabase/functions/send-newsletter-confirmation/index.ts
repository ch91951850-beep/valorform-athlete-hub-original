import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { newsletter, normalizeLang } from "../_shared/email-i18n.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

const ALLOWED_ORIGINS = [
  'https://xlsfqlezabkohyqoutac.lovableproject.com',
  'http://localhost:5173',
  'http://localhost:3000',
];

const getCorsHeaders = (origin: string | null) => {
  const isAllowed = origin && ALLOWED_ORIGINS.some(allowed =>
    origin === allowed || origin.endsWith('.lovableproject.com') || origin.endsWith('.lovable.app')
  );
  return {
    "Access-Control-Allow-Origin": isAllowed ? origin : ALLOWED_ORIGINS[0],
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  };
};

interface ConfirmationRequest {
  email: string;
  language?: string;
}

const maskEmail = (email: string): string => {
  if (!email || !email.includes("@")) return "[invalid]";
  return email.replace(/(.{2})(.*)(@.*)/, "$1***$3");
};

const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

const handler = async (req: Request): Promise<Response> => {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Require authenticated user to prevent abuse / spam relay
    const authHeader = req.headers.get("Authorization") || "";
    if (!authHeader.toLowerCase().startsWith("bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }
    const sb = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
    );
    const token = authHeader.replace(/^Bearer\s+/i, "");
    const { data: claimsData, error: claimsError } = await sb.auth.getClaims(token);
    if (claimsError || !claimsData?.claims?.sub) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const { email, language }: ConfirmationRequest = await req.json();

    if (!email || typeof email !== "string" || email.length > 254 || !emailRegex.test(email)) {
      console.log("[NEWSLETTER] Invalid email format received");
      return new Response(
        JSON.stringify({ error: "Invalid email format" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const sanitizedEmail = email.trim().toLowerCase();
    const callerEmail = (claimsData.claims.email as string | undefined)?.trim().toLowerCase();

    // Only allow sending to (a) the caller's own authenticated email, or
    // (b) an email that exists in newsletter_subscribers (created moments ago by the client).
    // This prevents authenticated users from using this endpoint as a Valorform-branded
    // email relay to arbitrary third parties.
    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    const { data: subRow } = await admin
      .from("newsletter_subscribers")
      .select("email")
      .eq("email", sanitizedEmail)
      .maybeSingle();

    if (sanitizedEmail !== callerEmail && !subRow) {
      console.log("[NEWSLETTER] Rejected relay attempt to non-subscriber, non-self email");
      return new Response(JSON.stringify({ error: "Not allowed" }), {
        status: 403,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const lang = normalizeLang(language);
    const t = newsletter[lang];
    console.log("[NEWSLETTER] Sending confirmation to:", maskEmail(sanitizedEmail), "lang:", lang);

    const bulletsHtml = t.bullets.map(
      (b, i) => `<li><strong>${["🧠","🥗","💪","⚽"][i] ?? ""} ${b.title}:</strong> ${b.body}</li>`
    ).join("");

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: "Valorform <onboarding@resend.dev>",
        to: [sanitizedEmail],
        subject: `${t.subject} 🏆`,
        html: `
          <!DOCTYPE html>
          <html lang="${lang}">
          <head>
            <meta charset="utf-8">
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: linear-gradient(135deg, #f97316, #ea580c); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 10px 0; }
              .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
              .highlight { color: #f97316; font-weight: bold; }
              .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header"><h1>${t.heading} 🏆</h1></div>
              <div class="content">
                <p>${t.hi}</p>
                <p>${t.thanks}</p>
                <p>${t.joined}</p>
                <ul>${bulletsHtml}</ul>
                <p>${t.cadence}</p>
                <p>${t.closing}<br><span class="highlight">${t.team}</span></p>
              </div>
              <div class="footer">
                <p>© ${new Date().getFullYear()} Valorform. ${t.rights}</p>
              </div>
            </div>
          </body>
          </html>
        `,
      }),
    });

    await response.json();
    console.log("[NEWSLETTER] Email sent successfully");

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("[NEWSLETTER] Error:", errorMessage);
    return new Response(
      JSON.stringify({ error: "Failed to send confirmation email" }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

serve(handler);

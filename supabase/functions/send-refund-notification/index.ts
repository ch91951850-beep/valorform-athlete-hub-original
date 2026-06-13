// Branded refund / cancellation notification email.
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { refund as refundI18n, normalizeLang } from "../_shared/email-i18n.ts";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
const ADMIN_EMAIL = "startupidea2026@gmail.com";

const ALLOWED_ORIGINS = [
  "https://xlsfqlezabkohyqoutac.lovableproject.com",
  "https://valorform-athlete-hub.lovable.app",
  "https://valorform.com",
  "https://www.valorform.com",
  "http://localhost:5173",
  "http://localhost:3000",
];
const cors = (origin: string | null) => {
  const ok = origin && (ALLOWED_ORIGINS.includes(origin) ||
    origin.endsWith(".lovableproject.com") || origin.endsWith(".lovable.app"));
  return {
    "Access-Control-Allow-Origin": ok ? origin : ALLOWED_ORIGINS[0],
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  };
};

const esc = (t: string) => t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

// Only service_role callers (stripe-webhook) may trigger refund / cancellation emails.
// Without this check, anonymous attackers could send Valorform-branded refund emails
// to any address (phishing). The anon JWT is public, so we must check role explicitly.
function isServiceRole(req: Request): boolean {
  try {
    const auth = req.headers.get("Authorization") || "";
    const token = auth.replace(/^Bearer\s+/i, "");
    if (!token) return false;
    const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return payload?.role === "service_role";
  } catch {
    return false;
  }
}

serve(async (req) => {
  const corsHeaders = cors(req.headers.get("origin"));
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  if (!isServiceRole(req)) {
    return new Response(JSON.stringify({ error: "Forbidden: service_role required" }), {
      status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const { email, amount, reason } = await req.json() as { email: string; amount: string; reason: "refund" | "cancellation" };
    if (!email || !emailRegex.test(email)) throw new Error("Invalid email");
    if (!["refund", "cancellation"].includes(reason)) throw new Error("Invalid reason");


    const title = reason === "refund" ? "Your refund has been processed" : "Your subscription has been cancelled";
    const intro = reason === "refund"
      ? `We've processed your refund of <strong>${esc(amount)}</strong>. Funds typically arrive in 5–10 business days, depending on your bank.`
      : `Your Valorform subscription has been cancelled. You won't be charged again. Any remaining time on your current period will still apply.`;

    const html = `
      <!DOCTYPE html><html><body style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:40px;color:#333;">
        <div style="text-align:center;border-bottom:3px solid #f97316;padding-bottom:20px;margin-bottom:30px;">
          <h1 style="color:#f97316;margin:0;">VALORFORM</h1>
          <p style="color:#666;margin:5px 0 0;">Built on Science. Driven by You</p>
        </div>
        <h2>${esc(title)}</h2>
        <p>${intro}</p>
        <p style="margin-top:30px;">If you have any questions, just reply to this email or contact our team.</p>
        <p style="color:#999;font-size:12px;text-align:center;margin-top:40px;border-top:1px solid #e5e7eb;padding-top:20px;">
          Valorform © ${new Date().getFullYear()} • All rights reserved
        </p>
      </body></html>`;

    await resend.emails.send({
      from: "Valorform <onboarding@resend.dev>",
      to: [email],
      bcc: [ADMIN_EMAIL],
      subject: title,
      html,
    });

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

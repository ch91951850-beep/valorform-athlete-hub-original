import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";
import { bookingConfirmed, sessionTypeLabels, normalizeLang, dateLocale } from "../_shared/email-i18n.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

async function requireAdmin(req: Request): Promise<{ ok: true } | { ok: false; res: Response }> {
  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return { ok: false, res: new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { "Content-Type": "application/json", ...corsHeaders } }) };
  }
  const token = authHeader.replace("Bearer ", "");
  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { global: { headers: { Authorization: authHeader } } });
  const { data, error } = await supabase.auth.getClaims(token);
  const userId = data?.claims?.sub;
  if (error || !userId) {
    return { ok: false, res: new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { "Content-Type": "application/json", ...corsHeaders } }) };
  }
  const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (!isAdmin) {
    return { ok: false, res: new Response(JSON.stringify({ error: "Forbidden" }), { status: 403, headers: { "Content-Type": "application/json", ...corsHeaders } }) };
  }
  return { ok: true };
}

function escapeHtml(input: unknown): string {
  if (input === null || input === undefined) return "";
  return String(input)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

// The recipient and every booking detail are read from the database by
// bookingId — the caller cannot choose who receives the email or what it says.
interface BookingConfirmationRequest {
  bookingId: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.res;

  try {
    const { bookingId } = (await req.json().catch(() => ({}))) as Partial<BookingConfirmationRequest>;
    if (typeof bookingId !== "string" || !UUID_RE.test(bookingId)) {
      return new Response(JSON.stringify({ error: "Invalid bookingId" }), {
        status: 400, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }
    const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
    const { data: booking } = await admin
      .from("session_bookings")
      .select("id, user_id, session_type, session_date, session_time, notes, language, status")
      .eq("id", bookingId).maybeSingle();
    if (!booking) {
      return new Response(JSON.stringify({ error: "Booking not found" }), {
        status: 404, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }
    if (booking.status !== "confirmed") {
      return new Response(JSON.stringify({ error: "Booking is not confirmed" }), {
        status: 409, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }
    const { data: owner } = await admin.auth.admin.getUserById(booking.user_id);
    const userEmail = owner?.user?.email;
    if (!userEmail) {
      return new Response(JSON.stringify({ error: "Booking owner has no email" }), {
        status: 404, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }
    const { data: profile } = await admin
      .from("profiles").select("full_name").eq("user_id", booking.user_id).maybeSingle();
    const userName = profile?.full_name || "Customer";
    const sessionType: string = booking.session_type;
    const sessionDate: string = booking.session_date;
    const sessionTime: string = booking.session_time;
    const notes: string | null = booking.notes;
    const language: string | null = booking.language;
    const lang = normalizeLang(language);
    const t = bookingConfirmed[lang];
    const sessionLabel = sessionTypeLabels[lang][sessionType] || sessionTypeLabels.en[sessionType] || sessionType;
    const formattedDate = new Date(sessionDate).toLocaleDateString(dateLocale(lang), {
      weekday: "long", year: "numeric", month: "long", day: "numeric",
    });

    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${RESEND_API_KEY}` },
      body: JSON.stringify({
        from: "Valorform <onboarding@resend.dev>",
        to: [userEmail],
        subject: t.subject,
        html: `
          <!DOCTYPE html>
          <html lang="${lang}">
          <head><meta charset="utf-8">
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
              .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
              .booking-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #10b981; }
              .detail-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee; }
              .detail-label { font-weight: bold; color: #666; }
              .detail-value { color: #333; }
              .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
              .confirmed-badge { background: #10b981; color: white; padding: 8px 16px; border-radius: 20px; display: inline-block; margin: 10px 0; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>${t.heading} ✅</h1>
                <p>${t.subheading}</p>
              </div>
              <div class="content">
                <p>${t.hi(escapeHtml(userName))}</p>
                <p>${t.intro}</p>
                <div class="booking-details">
                  <div class="detail-row"><span class="detail-label">${t.labels.sessionType}:</span><span class="detail-value">${escapeHtml(sessionLabel)}</span></div>
                  <div class="detail-row"><span class="detail-label">${t.labels.date}:</span><span class="detail-value">${escapeHtml(formattedDate)}</span></div>
                  <div class="detail-row"><span class="detail-label">${t.labels.time}:</span><span class="detail-value">${escapeHtml(sessionTime)}</span></div>
                  ${notes ? `<div class="detail-row"><span class="detail-label">${t.labels.notes}:</span><span class="detail-value">${escapeHtml(notes)}</span></div>` : ""}
                  <div class="detail-row"><span class="detail-label">${t.labels.status}:</span><span class="confirmed-badge">✓ ${t.confirmedBadge}</span></div>
                </div>
                <p><strong>${t.beforeTitle}</strong></p>
                <ul>${t.beforeBullets.map(b => `<li>${b}</li>`).join("")}</ul>
                <p><strong>${t.rescheduleTitle}</strong></p>
                <p>${t.rescheduleBody}</p>
                <p>${t.closing}</p>
                <p><strong>${t.team}</strong></p>
              </div>
              <div class="footer">
                <p>© ${new Date().getFullYear()} Valorform. All rights reserved.</p>
                <p>${t.tagline}</p>
              </div>
            </div>
          </body>
          </html>
        `,
      }),
    });

    return new Response(JSON.stringify({ success: true }), {
      status: 200, headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error:", errorMessage);
    return new Response(JSON.stringify({ error: "Failed to send booking confirmation" }), {
      status: 500, headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
};

serve(handler);

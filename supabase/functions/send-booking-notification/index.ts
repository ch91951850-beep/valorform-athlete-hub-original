import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";
import { bookingRequested, sessionTypeLabels, normalizeLang, dateLocale } from "../_shared/email-i18n.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const ADMIN_EMAIL = "startupidea2026@gmail.com";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function escapeHtml(input: unknown): string {
  if (input === null || input === undefined) return "";
  return String(input)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

interface BookingNotificationRequest {
  bookingId: string;
  userEmail: string;
  userName: string;
  sessionType: string;
  sessionDate: string;
  sessionTime: string;
  notes?: string;
  language?: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401, headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
  const token = authHeader.replace("Bearer ", "");
  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: claims, error: authErr } = await supabase.auth.getClaims(token);
  const callerEmail = claims?.claims?.email as string | undefined;
  if (authErr || !claims?.claims?.sub || !callerEmail) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401, headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }

  try {
    const { bookingId, userName, sessionType, sessionDate, sessionTime, notes, language }: BookingNotificationRequest = await req.json();
    const userEmail = callerEmail;
    const lang = normalizeLang(language);
    const t = bookingRequested[lang];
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
        html: `<!DOCTYPE html><html lang="${lang}"><body style="font-family:Arial,sans-serif;color:#333;">
          <div style="max-width:600px;margin:0 auto;padding:20px;">
            <h1>${t.heading} 🎉</h1>
            <p>${t.hi(escapeHtml(userName))}</p>
            <p>${t.intro}</p>
            <p><strong>${t.labels.session}:</strong> ${escapeHtml(sessionLabel)}<br>
               <strong>${t.labels.date}:</strong> ${escapeHtml(formattedDate)}<br>
               <strong>${t.labels.time}:</strong> ${escapeHtml(sessionTime)}</p>
            ${notes ? `<p><strong>${t.labels.notes}:</strong> ${escapeHtml(notes)}</p>` : ""}
            <p>${t.pending}</p>
            <p>${t.team}</p>
          </div></body></html>`,
      }),
    });

    // Admin notification always in English
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${RESEND_API_KEY}` },
      body: JSON.stringify({
        from: "Valorform Bookings <onboarding@resend.dev>",
        to: [ADMIN_EMAIL],
        subject: `New Booking: ${escapeHtml(sessionLabel)} - ${escapeHtml(new Date(sessionDate).toLocaleDateString("en-US"))}`,
        html: `<!DOCTYPE html><html><body style="font-family:Arial,sans-serif;">
          <h2>New Booking Request</h2>
          <p><strong>Client:</strong> ${escapeHtml(userName) || "N/A"}<br>
             <strong>Email:</strong> ${escapeHtml(userEmail)}<br>
             <strong>Session:</strong> ${escapeHtml(sessionTypeLabels.en[sessionType] || sessionType)}<br>
             <strong>Date:</strong> ${escapeHtml(new Date(sessionDate).toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" }))}<br>
             <strong>Time:</strong> ${escapeHtml(sessionTime)}<br>
             <strong>Booking ID:</strong> ${escapeHtml(bookingId)}<br>
             <strong>Locale:</strong> ${lang}</p>
          ${notes ? `<p><strong>Notes:</strong> ${escapeHtml(notes)}</p>` : ""}
        </body></html>`,
      }),
    });

    return new Response(JSON.stringify({ success: true }), {
      status: 200, headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error:", errorMessage);
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500, headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
};

serve(handler);

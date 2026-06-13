import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const ADMIN_EMAIL = "startupidea2026@gmail.com";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

function escapeHtml(input: unknown): string {
  if (input === null || input === undefined) return "";
  return String(input)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

interface BookingNotificationRequest {
  bookingId: string;
  userEmail: string;
  userName: string;
  sessionType: string;
  sessionDate: string;
  sessionTime: string;
  notes?: string;
}

const sessionTypeLabels: Record<string, string> = {
  gym_training: "Gym Training",
  nutrition: "Nutrition Consultation",
  psychology: "Psychology Session",
  performance_diagnostic: "Performance Diagnostic",
  football_training: "Football Training",
  lactate_test: "Lactate Test",
  vo2_max: "VO2 Max Test",
};

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // Require authenticated user
  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json", ...corsHeaders },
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
      status: 401,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }

  try {
    const {
      bookingId,
      userName,
      sessionType,
      sessionDate,
      sessionTime,
      notes,
    }: BookingNotificationRequest = await req.json();
    // Ignore any caller-supplied email — always use the authenticated user's email
    // to prevent attackers sending booking emails to arbitrary recipients.
    const userEmail = callerEmail;

    const sessionLabel = sessionTypeLabels[sessionType] || sessionType;
    const formattedDate = new Date(sessionDate).toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    const userEmailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: "Valorform <onboarding@resend.dev>",
        to: [userEmail],
        subject: "Your Session Booking Confirmation - Valorform",
        html: `<!DOCTYPE html><html><body style="font-family:Arial,sans-serif;color:#333;">
          <div style="max-width:600px;margin:0 auto;padding:20px;">
            <h1>Booking Confirmed! 🎉</h1>
            <p>Hi ${escapeHtml(userName) || "there"},</p>
            <p>Your training session is booked.</p>
            <p><strong>Session:</strong> ${escapeHtml(sessionLabel)}<br>
               <strong>Date:</strong> ${escapeHtml(formattedDate)}<br>
               <strong>Time:</strong> ${escapeHtml(sessionTime)}</p>
            ${notes ? `<p><strong>Notes:</strong> ${escapeHtml(notes)}</p>` : ""}
            <p>Our team will confirm shortly.</p>
            <p>— The Valorform Team</p>
          </div></body></html>`,
      }),
    });
    await userEmailResponse.json();

    const adminEmailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: "Valorform Bookings <onboarding@resend.dev>",
        to: [ADMIN_EMAIL],
        subject: `New Booking: ${escapeHtml(sessionLabel)} - ${escapeHtml(formattedDate)}`,
        html: `<!DOCTYPE html><html><body style="font-family:Arial,sans-serif;">
          <h2>New Booking Request</h2>
          <p><strong>Client:</strong> ${escapeHtml(userName) || "N/A"}<br>
             <strong>Email:</strong> ${escapeHtml(userEmail)}<br>
             <strong>Session:</strong> ${escapeHtml(sessionLabel)}<br>
             <strong>Date:</strong> ${escapeHtml(formattedDate)}<br>
             <strong>Time:</strong> ${escapeHtml(sessionTime)}<br>
             <strong>Booking ID:</strong> ${escapeHtml(bookingId)}</p>
          ${notes ? `<p><strong>Notes:</strong> ${escapeHtml(notes)}</p>` : ""}
        </body></html>`,
      }),
    });
    await adminEmailResponse.json();

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error:", errorMessage);
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
};

serve(handler);

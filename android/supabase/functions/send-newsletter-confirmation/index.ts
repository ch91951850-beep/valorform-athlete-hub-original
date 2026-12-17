// Sends the newsletter welcome/confirmation email + the subscriber's first
// daily tip (topic 0 of their selection). Called once at signup by the
// database trigger on newsletter_subscribers, using the service credential.
// Callers without that credential are rejected, and a subscriber who already
// received the welcome email is never sent it again or modified.
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { newsletter, normalizeLang, type Lang } from "../_shared/email-i18n.ts";
import { isServiceRoleRequest } from "../_shared/service-auth.ts";
import {
  TIPS, TOPICS, TOPIC_LABEL, TOPIC_EMOJI, buildTipHtml, tipForDate, type Topic,
} from "../_shared/newsletter-tips.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
const RESEND_GATEWAY_URL = "https://connector-gateway.lovable.dev/resend/emails";
const FROM = "Valorform <newsletter@valorform.com>";
const BASE_URL = "https://valorform.com";

const ALLOWED_ORIGINS = [
  "https://0d050adf-3df2-48ce-9517-90d1204fb5fd.lovableproject.com",
  "http://localhost:5173",
  "http://localhost:3000",
];
const getCorsHeaders = (origin: string | null) => {
  const isAllowed = origin && ALLOWED_ORIGINS.some((a) =>
    origin === a || origin.endsWith(".lovableproject.com") || origin.endsWith(".lovable.app") || origin.endsWith(".valorform.com") || origin === "https://valorform.com",
  );
  return {
    "Access-Control-Allow-Origin": isAllowed ? origin : ALLOWED_ORIGINS[0],
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  };
};

const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const maskEmail = (e: string) => e.replace(/(.{2})(.*)(@.*)/, "$1***$3");

// Localized labels for the topic-selection recap in the welcome email.
const TOPIC_LABEL_I18N: Record<Lang, Record<Topic, string>> = {
  en: { nutrition: "Nutrition", performance: "Performance", psychology: "Psychology" },
  de: { nutrition: "Ernährung", performance: "Leistung", psychology: "Psychologie" },
  nl: { nutrition: "Voeding", performance: "Prestaties", psychology: "Psychologie" },
  pl: { nutrition: "Wyżywienie", performance: "Wydajność", psychology: "Psychologie" },
};

const YOU_SELECTED: Record<Lang, string> = {
  en: "You selected these topics:",
  de: "Du hast diese Themen ausgewählt:",
  nl: "Je hebt deze onderwerpen gekozen:",
  pl: "Wybrałeś te tematy:",
};

const FIRST_TIP_HINT: Record<Lang, string> = {
  en: "Your first tip is on the way in a separate email.",
  de: "Dein erster Tipp kommt gleich in einer separaten E-Mail.",
  nl: "Je eerste tip komt zo in een aparte e-mail.",
  pl: "Pierwsza wskazówka dotrze osobnym e-mailem.",
};

const CONFIRM_TEXT: Record<Lang, { line: string; button: string }> = {
  en: { line: "Please confirm your email address to keep receiving your daily tips.", button: "Confirm my subscription" },
  de: { line: "Bitte bestätige deine E-Mail-Adresse, damit du deine täglichen Tipps weiterhin erhältst.", button: "Anmeldung bestätigen" },
  nl: { line: "Bevestig je e-mailadres om je dagelijkse tips te blijven ontvangen.", button: "Inschrijving bevestigen" },
  pl: { line: "Potwierdź swój adres e-mail, aby nadal otrzymywać codzienne wskazówki.", button: "Potwierdź subskrypcję" },
};

async function resendSend(to: string, subject: string, html: string) {
  const res = await fetch(RESEND_GATEWAY_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${LOVABLE_API_KEY}`,
      "X-Connection-Api-Key": RESEND_API_KEY ?? "",
    },
    body: JSON.stringify({ from: FROM, to: [to], subject, html }),
  });
  const raw = await res.text().catch(() => "");
  if (!res.ok) {
    console.error("[NEWSLETTER] Resend gateway error", res.status, raw.slice(0, 300));
    return { ok: false, status: res.status, messageId: null as string | null, error: raw.slice(0, 300) };
  }
  let messageId: string | null = null;
  try { messageId = (JSON.parse(raw) as { id?: string }).id ?? null; } catch { /* ignore */ }
  return { ok: true, status: res.status, messageId, error: null as string | null };
}

function buildWelcomeHtml(lang: Lang, selectedTopics: Topic[], manageLink: string, unsubLink: string, confirmLink?: string): string {
  const t = newsletter[lang];
  const confirmHtml = confirmLink
    ? `<p>${CONFIRM_TEXT[lang].line}</p><p style="text-align:center;margin:24px 0"><a href="${confirmLink}" style="background:#ea580c;color:#fff;text-decoration:none;font-weight:bold;padding:12px 24px;border-radius:8px;display:inline-block">${CONFIRM_TEXT[lang].button}</a></p>`
    : "";
  const topicListHtml = selectedTopics.length
    ? `<p><strong>${YOU_SELECTED[lang]}</strong></p><ul>${
        selectedTopics.map((topic) =>
          `<li>${TOPIC_EMOJI[topic]} ${TOPIC_LABEL_I18N[lang][topic]}</li>`,
        ).join("")
      }</ul><p>${FIRST_TIP_HINT[lang]}</p>`
    : "";
  return `<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8"><style>
    body{font-family:Arial,sans-serif;line-height:1.6;color:#333}
    .container{max-width:600px;margin:0 auto;padding:20px}
    .header{background:linear-gradient(135deg,#f97316,#ea580c);color:#fff;padding:30px;text-align:center;border-radius:10px 10px 10px 0}
    .content{background:#f9fafb;padding:30px;border-radius:0 0 10px 10px}
    .highlight{color:#f97316;font-weight:bold}
    .footer{text-align:center;margin-top:20px;color:#666;font-size:12px}
  </style></head><body><div class="container">
    <div class="header"><h1>${t.heading} 🏆</h1></div>
    <div class="content">
      <p>${t.hi}</p><p>${t.thanks}</p>
      ${confirmHtml}
      ${topicListHtml}
      <p>${t.cadence}</p>
      <p>${t.closing}<br><span class="highlight">${t.team}</span></p>
      <hr style="border:none;border-top:1px solid #e2e8f0;margin:24px 0">
      <p style="font-size:12px;color:#94a3b8;line-height:1.5">
        <a href="${manageLink}" style="color:#ea580c">Manage topics</a> ·
        <a href="${unsubLink}" style="color:#ea580c">Unsubscribe</a>
      </p>
    </div>
    <div class="footer"><p>© ${new Date().getFullYear()} Valorform. ${t.rights}</p></div>
  </div></body></html>`;
}


const handler = async (req: Request): Promise<Response> => {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const url = new URL(req.url);

  // ------- Public preview mode (returns rendered HTML, no send) -------
  // GET ?preview=welcome&lang=de&topics=nutrition,psychology
  if (req.method === "GET" && url.searchParams.get("preview") === "welcome") {
    const lang = normalizeLang(url.searchParams.get("lang") ?? "en");
    const rawTopics = (url.searchParams.get("topics") ?? "nutrition,performance,psychology")
      .split(",").map((s) => s.trim())
      .filter((x): x is Topic => TOPICS.includes(x as Topic));
    const html = buildWelcomeHtml(
      lang, rawTopics,
      `${BASE_URL}/manage-newsletter?token=PREVIEW`,
      `${BASE_URL}/manage-newsletter?token=PREVIEW&action=unsubscribe`,
      `${BASE_URL}/manage-newsletter?token=PREVIEW&action=confirm`,
    );
    return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
  }

  try {
    const body = await req.json() as {
      email?: string; language?: string; topics?: string[];
      testSend?: boolean;
    };
    const { email, language, topics, testSend } = body;

    if (testSend !== true && (!email || typeof email !== "string" || email.length > 254 || !emailRegex.test(email))) {
      return new Response(JSON.stringify({ error: "Invalid email format" }), {
        status: 400, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }
    const sanitizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    // ------- Admin test-send mode -------
    // Requires a bearer token belonging to an authenticated admin.
    // Renders the exact welcome + first-tip and sends them only to the signed-in
    // admin's own account address; the request cannot choose a recipient.
    // without touching newsletter_subscribers.
    if (testSend === true) {
      const authHeader = req.headers.get("Authorization") ?? "";
      const token = authHeader.replace(/^Bearer\s+/i, "").trim();
      if (!token) {
        return new Response(JSON.stringify({ error: "unauthorized" }), {
          status: 401, headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }
      const { data: authData, error: authErr } = await admin.auth.getUser(token);
      if (authErr || !authData?.user) {
        return new Response(JSON.stringify({ error: "unauthorized" }), {
          status: 401, headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }
      const { data: isAdmin } = await admin.rpc("has_role", { _user_id: authData.user.id, _role: "admin" });
      if (!isAdmin) {
        return new Response(JSON.stringify({ error: "forbidden" }), {
          status: 403, headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }
      const recipient = (authData.user.email ?? "").trim().toLowerCase();
      if (!recipient || !emailRegex.test(recipient)) {
        return new Response(JSON.stringify({ error: "no_account_email" }), {
          status: 400, headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }
      const lang = normalizeLang(language);
      const t = newsletter[lang];
      const selectedTopics: Topic[] = (Array.isArray(topics) ? topics : ["nutrition","performance","psychology"])
        .filter((x): x is Topic => TOPICS.includes(x as Topic));
      const manageLink = `${BASE_URL}/manage-newsletter?token=TEST`;
      const unsubLink  = `${BASE_URL}/manage-newsletter?token=TEST&action=unsubscribe`;
      const welcomeHtml = buildWelcomeHtml(lang, selectedTopics, manageLink, unsubLink, `${BASE_URL}/manage-newsletter?token=TEST&action=confirm`);
      const r1 = await resendSend(recipient, `[TEST] ${t.subject} 🏆`, welcomeHtml);
      let r2: Awaited<ReturnType<typeof resendSend>> = { ok: true, status: 0, messageId: null, error: null };
      if (selectedTopics.length > 0) {
        const firstTopic = selectedTopics[0];
        const tip = tipForDate(firstTopic, new Date());
        r2 = await resendSend(recipient, `[TEST] ${TOPIC_EMOJI[firstTopic]} ${tip.title}`,
          buildTipHtml(firstTopic, tip, unsubLink, manageLink));
      }
      return new Response(JSON.stringify({
        testSend: true, lang, topics: selectedTopics,
        welcome: r1, firstTip: r2,
      }), { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } });
    }

    // ------- Normal signup flow: send welcome + first tip -------
    // Only the backend (signup trigger) may start this flow.
    if (!(await isServiceRoleRequest(req))) {
      return new Response(JSON.stringify({ error: "unauthorized" }), {
        status: 401, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }
    // Anti-relay: the subscriber row must exist.
    const { data: subRow } = await admin
      .from("newsletter_subscribers")
      .select("id,email,topics,manage_token,language,topics_sent_count,last_topic_sent")
      .eq("email", sanitizedEmail)
      .maybeSingle();
    if (!subRow) {
      return new Response(JSON.stringify({ error: "Subscriber not found" }), {
        status: 403, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Welcome is sent once: never re-send or rewrite an existing delivery history.
    const already = subRow as { topics_sent_count?: number | null; last_topic_sent?: string | null };
    if ((already.topics_sent_count ?? 0) > 0 || already.last_topic_sent) {
      return new Response(JSON.stringify({ success: true, skipped: "already_welcomed" }), {
        status: 200, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const lang = normalizeLang(language ?? (subRow as { language?: string }).language ?? "en");
    const t = newsletter[lang];
    const selectedTopics: Topic[] = (Array.isArray(topics) && topics.length > 0
      ? topics
      : (subRow.topics as string[] | null) ?? []
    ).filter((x): x is Topic => TOPICS.includes(x as Topic));
    const manageToken = subRow.manage_token as string | null;
    const manageLink = manageToken
      ? `${BASE_URL}/manage-newsletter?token=${manageToken}`
      : `${BASE_URL}/unsubscribe?email=${encodeURIComponent(sanitizedEmail)}`;
    const unsubLink = manageToken
      ? `${BASE_URL}/manage-newsletter?token=${manageToken}&action=unsubscribe`
      : `${BASE_URL}/unsubscribe?email=${encodeURIComponent(sanitizedEmail)}`;

    console.log("[NEWSLETTER] Confirmation to:", maskEmail(sanitizedEmail), "lang:", lang, "topics:", selectedTopics);

    // 1) Welcome / confirmation email
    // Double opt-in: daily tips continue only after this link is opened.
    const confirmLink = manageToken ? `${BASE_URL}/manage-newsletter?token=${manageToken}&action=confirm` : undefined;
    const welcomeHtml = buildWelcomeHtml(lang, selectedTopics, manageLink, unsubLink, confirmLink);
    const r1 = await resendSend(sanitizedEmail, `${t.subject} 🏆`, welcomeHtml);
    await admin.from("newsletter_send_log").insert({
      subscriber_id: subRow.id, email: sanitizedEmail,
      topic: selectedTopics[0] ?? null, tip_title: t.subject,
      kind: "welcome", language: lang,
      status: r1.ok ? "sent" : "failed",
      error_message: r1.ok ? null : (r1.error ?? `HTTP ${r1.status}`),
      resend_message_id: r1.messageId,
    });

    // 2) First daily tip
    let r2: Awaited<ReturnType<typeof resendSend>> = { ok: true, status: 0, messageId: null, error: null };
    if (selectedTopics.length > 0) {
      const firstTopic = selectedTopics[0];
      const tip = tipForDate(firstTopic, new Date());
      const tipHtml = buildTipHtml(firstTopic, tip, unsubLink, manageLink);
      r2 = await resendSend(sanitizedEmail, `${TOPIC_EMOJI[firstTopic]} ${tip.title}`, tipHtml);
      await admin.from("newsletter_send_log").insert({
        subscriber_id: subRow.id, email: sanitizedEmail,
        topic: firstTopic, tip_title: tip.title,
        kind: "tip", language: lang,
        status: r2.ok ? "sent" : "failed",
        error_message: r2.ok ? null : (r2.error ?? `HTTP ${r2.status}`),
        resend_message_id: r2.messageId,
      });
      if (r2.ok) {
        await admin.from("newsletter_subscribers")
          .update({ last_topic_sent: firstTopic, topics_sent_count: 1 })
          .eq("id", subRow.id);
      }
    }

    return new Response(
      JSON.stringify({ success: r1.ok, welcomeStatus: r1.status, firstTipStatus: r2.status }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } },
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("[NEWSLETTER] Error:", errorMessage);
    return new Response(
      JSON.stringify({ error: "Failed to send confirmation email" }),
      { status: 500, headers: { "Content-Type": "application/json", ...getCorsHeaders(req.headers.get("origin")) } },
    );
  }
};


serve(handler);

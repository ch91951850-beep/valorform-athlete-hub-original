// Daily Valorform newsletter — rotates each subscriber through their chosen
// topics (nutrition / performance / psychology). Triggered by pg_cron daily.
// Logs every send attempt to public.newsletter_send_log for admin auditing.
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import {
  TIPS, TOPICS, TOPIC_EMOJI, buildTipHtml, pickNextTopic, tipForDate, type Topic,
} from "../_shared/newsletter-tips.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
const RESEND_GATEWAY_URL = "https://connector-gateway.lovable.dev/resend/emails";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const FROM = "Valorform <newsletter@valorform.com>";
const BASE_URL = "https://valorform.com";

function unsubUrl(token: string | null, email: string): string {
  return token
    ? `${BASE_URL}/manage-newsletter?token=${token}&action=unsubscribe`
    : `${BASE_URL}/unsubscribe?email=${encodeURIComponent(email)}`;
}
function manageUrl(token: string | null, email: string): string {
  return token
    ? `${BASE_URL}/manage-newsletter?token=${token}`
    : `${BASE_URL}/unsubscribe?email=${encodeURIComponent(email)}`;
}

async function sendOne(to: string, topic: Topic, tip: { title: string; body: string }, token: string | null) {
  const html = buildTipHtml(topic, tip, unsubUrl(token, to), manageUrl(token, to));
  const subject = `${TOPIC_EMOJI[topic]} ${tip.title}`;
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
    return { ok: false, status: res.status, error: raw.slice(0, 300), messageId: null as string | null };
  }
  let messageId: string | null = null;
  try { messageId = (JSON.parse(raw) as { id?: string }).id ?? null; } catch { /* ignore */ }
  return { ok: true, status: res.status, messageId };
}


serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok");
  try {
    const url = new URL(req.url);

    // Public preview mode: returns rendered HTML for a given topic (no auth,
    // no email sent). Handy for verifying tip content before it goes out.
    if (url.searchParams.get("preview") === "1") {
      const topic = (url.searchParams.get("topic") as Topic) || "nutrition";
      const t = TOPICS.includes(topic) ? topic : "nutrition";
      const tip = tipForDate(t, new Date());
      const html = buildTipHtml(t, tip, `${BASE_URL}/manage-newsletter`, `${BASE_URL}/manage-newsletter`);
      return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
    }

    // Everything else requires the shared cron secret.
    const expected = Deno.env.get("CRON_SECRET");
    const provided = req.headers.get("x-cron-secret");
    if (!expected || provided !== expected) {
      return new Response(JSON.stringify({ error: "unauthorized" }), {
        status: 401, headers: { "Content-Type": "application/json" },
      });
    }
    if (!RESEND_API_KEY || !LOVABLE_API_KEY) {
      return new Response(JSON.stringify({ error: "Resend gateway not configured" }), { status: 500 });
    }

    const dryRun = url.searchParams.get("dryRun") === "1";
    const overrideTo = url.searchParams.get("to");
    const forcedTopic = url.searchParams.get("topic") as Topic | null;
    const today = new Date();
    const sb = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    if (overrideTo) {
      const topic = forcedTopic && TOPICS.includes(forcedTopic) ? forcedTopic : "nutrition";
      const tip = tipForDate(topic, today);
      if (dryRun) {
        return new Response(JSON.stringify({ dryRun: true, topic, tip, to: overrideTo }), {
          headers: { "Content-Type": "application/json" },
        });
      }
      const r = await sendOne(overrideTo, topic, tip, null);
      await sb.from("newsletter_send_log").insert({
        email: overrideTo, topic, tip_title: tip.title, kind: "tip",
        status: r.ok ? "sent" : "failed", error_message: r.ok ? null : (r.error ?? `HTTP ${r.status}`),
        resend_message_id: r.messageId,
      });
      return new Response(JSON.stringify({ topic, tip: tip.title, to: overrideTo, ...r }), {
        status: r.ok ? 200 : 502, headers: { "Content-Type": "application/json" },
      });
    }

    const { data: subs, error } = await sb
      .from("newsletter_subscribers")
      .select("id,email,topics,topics_sent_count,manage_token,language")
      .eq("is_confirmed", true)
      .is("unsubscribed_at", null);
    if (error) throw error;

    if (dryRun) {
      return new Response(JSON.stringify({
        dryRun: true, date: today.toISOString().slice(0, 10),
        subscriberCount: subs?.length ?? 0,
      }), { headers: { "Content-Type": "application/json" } });
    }

    let sent = 0, failed = 0;
    const errors: { email: string; error: string }[] = [];
    for (const s of subs ?? []) {
      const subTopics = Array.isArray(s.topics) && s.topics.length > 0
        ? (s.topics as Topic[])
        : [...TOPICS];
      const subTopic = pickNextTopic(subTopics, s.topics_sent_count ?? 0);
      if (!subTopic) continue;
      const subTip = tipForDate(subTopic, today);

      const r = await sendOne(s.email, subTopic, subTip, s.manage_token ?? null);
      await sb.from("newsletter_send_log").insert({
        subscriber_id: s.id, email: s.email, topic: subTopic, tip_title: subTip.title,
        kind: "tip", language: (s as { language?: string }).language ?? null,
        status: r.ok ? "sent" : "failed",
        error_message: r.ok ? null : (r.error ?? `HTTP ${r.status}`),
        resend_message_id: r.messageId,
      });
      if (r.ok) {
        sent++;
        await sb.from("newsletter_subscribers")
          .update({ last_topic_sent: subTopic, topics_sent_count: (s.topics_sent_count ?? 0) + 1 })
          .eq("id", s.id);
      } else {
        failed++;
        errors.push({ email: s.email.replace(/(.{2}).*(@.*)/, "$1***$2"), error: r.error ?? `HTTP ${r.status}` });
      }
      await new Promise((r) => setTimeout(r, 120));
    }

    return new Response(JSON.stringify({ sent, failed, errors }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("[send-daily-newsletter] fatal:", (e as Error).message);
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500, headers: { "Content-Type": "application/json" },
    });
  }
});

// Re-export for tests
export { pickNextTopic, tipForDate, TIPS, TOPICS };

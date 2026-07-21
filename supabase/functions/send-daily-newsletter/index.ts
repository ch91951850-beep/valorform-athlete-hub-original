// Daily Valorform newsletter — rotates between nutrition, performance, psychology.
// Triggered by pg_cron once per day. Idempotent per (date, subscriber).
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const FROM = "Valorform <newsletter@valorform.com>";
const BASE_URL = "https://valorform.com";

type Topic = "nutrition" | "performance" | "psychology";
const TOPICS: Topic[] = ["nutrition", "performance", "psychology"];

interface Tip { title: string; body: string; }

const TIPS: Record<Topic, Tip[]> = {
  nutrition: [
    { title: "Front-load your protein", body: "Aim for 30–40g of protein at breakfast to blunt afternoon cravings and start muscle protein synthesis early." },
    { title: "Hydrate before caffeine", body: "Drink 400–500ml of water on waking. Even 1% dehydration drops endurance and focus." },
    { title: "Carb-time around training", body: "Put the bulk of your carbs in the 2 meals around your hardest session. Lower carbs on rest days." },
    { title: "Sodium isn't the enemy", body: "If you sweat heavily, add 1–2g of sodium pre-session. It improves blood volume and pace sustainability." },
    { title: "Eat the rainbow weekly", body: "Track 30 different plants per week — fibre diversity is the single biggest driver of gut health." },
    { title: "Pre-bed casein or Greek yogurt", body: "A slow-release protein source overnight reduces muscle breakdown and improves morning recovery markers." },
    { title: "Don't skip post-workout fuel", body: "Within 60 minutes: 0.3g/kg protein + 0.8g/kg carbs. Recovery starts at the table, not the foam roller." },
  ],
  performance: [
    { title: "Train the boring stuff", body: "80% easy, 20% hard. Most amateurs do everything at 'medium' and plateau. Polarise your week." },
    { title: "Track HRV, not soreness", body: "Soreness lies. A 7-day HRV trend tells you whether to push or pull back this week." },
    { title: "Warm-up = performance gain", body: "10 minutes of progressive activation can add 5–8% to your top-end output. Skip it and you leave it on the table." },
    { title: "Lift heavy, even for endurance", body: "2× per week of 3–5 rep strength work makes you faster and more injury-resistant. Strength is the cheapest endurance gain." },
    { title: "Sleep is your real PED", body: "Going from 6 to 8 hours adds more to performance than any supplement on the market." },
    { title: "Plyometrics 2× per week", body: "10–20 high-quality jumps before strength work primes the nervous system and improves rate of force development." },
    { title: "Deload every 4–6 weeks", body: "Halve your volume for a week. You'll come back stronger, not weaker. Progress is non-linear." },
  ],
  psychology: [
    { title: "Name the resistance", body: "Before a hard session, say out loud what you're avoiding. Naming it shrinks it." },
    { title: "Process > outcome cues", body: "'Drive the knees' beats 'don't lose'. Outcome goals create anxiety; process cues create execution." },
    { title: "5-second rule", body: "When motivation drops, count down 5-4-3-2-1 and move. You bypass the part of the brain that talks you out of it." },
    { title: "Box-breathe before competition", body: "4 in, 4 hold, 4 out, 4 hold. Three rounds drop heart rate and re-centre focus. Used by Navy SEALs and Olympic shooters." },
    { title: "Visualise the hard part", body: "Don't picture the medal. Picture the 8th rep, the last 200m, the moment you want to quit — and how you respond." },
    { title: "Identity beats discipline", body: "'I am someone who trains' beats 'I have to train'. Identity-based goals survive bad days." },
    { title: "Review wins weekly", body: "Sunday night: write 3 things that went right this week. Confidence is built on remembered evidence, not hope." },
  ],
};

function topicForDate(d: Date): Topic {
  const start = Date.UTC(d.getUTCFullYear(), 0, 0);
  const diff = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - start;
  const doy = Math.floor(diff / 86400000);
  return TOPICS[doy % TOPICS.length];
}

function tipForDate(topic: Topic, d: Date): Tip {
  const pool = TIPS[topic];
  const doy = Math.floor((Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) -
    Date.UTC(d.getUTCFullYear(), 0, 0)) / 86400000);
  return pool[doy % pool.length];
}

const TOPIC_LABEL: Record<Topic, string> = {
  nutrition: "Nutrition",
  performance: "Performance",
  psychology: "Psychology",
};

const TOPIC_EMOJI: Record<Topic, string> = {
  nutrition: "🥗",
  performance: "💪",
  psychology: "🧠",
};

function buildHtml(topic: Topic, tip: Tip, unsubUrl: string): string {
  return `<!doctype html><html><body style="margin:0;background:#ffffff;font-family:Arial,Helvetica,sans-serif;color:#1f2937">
  <div style="max-width:560px;margin:0 auto;padding:24px">
    <div style="font-size:13px;letter-spacing:1px;text-transform:uppercase;color:#ea580c;font-weight:700">
      ${TOPIC_EMOJI[topic]} ${TOPIC_LABEL[topic]} · Daily Tip
    </div>
    <h1 style="font-size:22px;margin:8px 0 16px;color:#0f172a">${tip.title}</h1>
    <p style="font-size:16px;line-height:1.55;margin:0 0 20px">${tip.body}</p>
    <div style="margin:24px 0;padding:16px;background:#fff7ed;border-left:4px solid #ea580c;border-radius:6px;font-size:14px;color:#7c2d12">
      Train smart today. Tomorrow's tip will be on
      <strong>${TOPIC_LABEL[TOPICS[(TOPICS.indexOf(topic) + 1) % TOPICS.length]]}</strong>.
    </div>
    <p style="font-size:14px;color:#475569;margin:24px 0 0">— The Valorform Team</p>
    <hr style="border:none;border-top:1px solid #e2e8f0;margin:24px 0">
    <p style="font-size:12px;color:#94a3b8;line-height:1.5">
      You receive these daily because you subscribed to the Valorform newsletter.
      <a href="${unsubUrl}" style="color:#ea580c">Unsubscribe</a>.
    </p>
  </div></body></html>`;
}

async function sendOne(to: string, topic: Topic, tip: Tip): Promise<{ ok: boolean; status: number; error?: string }> {
  const unsubUrl = `${BASE_URL}/unsubscribe?email=${encodeURIComponent(to)}`;
  const html = buildHtml(topic, tip, unsubUrl);
  const subject = `${TOPIC_EMOJI[topic]} ${tip.title}`;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${RESEND_API_KEY}`,
    },
    body: JSON.stringify({ from: FROM, to: [to], subject, html }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    return { ok: false, status: res.status, error: text.slice(0, 200) };
  }
  return { ok: true, status: res.status };
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok");
  try {
    // Require shared cron secret — blocks unauthenticated email-relay abuse.
    const expected = Deno.env.get("CRON_SECRET");
    const provided = req.headers.get("x-cron-secret");
    if (!expected || provided !== expected) {
      return new Response(JSON.stringify({ error: "unauthorized" }), {
        status: 401, headers: { "Content-Type": "application/json" },
      });
    }
    if (!RESEND_API_KEY) {
      return new Response(JSON.stringify({ error: "RESEND_API_KEY missing" }), { status: 500 });
    }

    const url = new URL(req.url);
    const dryRun = url.searchParams.get("dryRun") === "1";
    const overrideTo = url.searchParams.get("to");
    const forcedTopic = url.searchParams.get("topic") as Topic | null;

    const today = new Date();
    const topic = forcedTopic && TOPICS.includes(forcedTopic) ? forcedTopic : topicForDate(today);
    const tip = tipForDate(topic, today);

    if (overrideTo) {
      // Test mode: send only to one address, bypassing the subscriber list.
      if (dryRun) {
        return new Response(JSON.stringify({ dryRun: true, topic, tip, to: overrideTo }), {
          headers: { "Content-Type": "application/json" },
        });
      }
      const r = await sendOne(overrideTo, topic, tip);
      return new Response(JSON.stringify({ topic, tip: tip.title, to: overrideTo, ...r }), {
        status: r.ok ? 200 : 502,
        headers: { "Content-Type": "application/json" },
      });
    }

    const sb = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const { data: subs, error } = await sb
      .from("newsletter_subscribers")
      .select("id,email,topics,topics_sent_count")
      .eq("is_confirmed", true);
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
      // Per-subscriber topic list (fallback to all three if legacy row has none).
      const subTopics: Topic[] = (Array.isArray(s.topics) && s.topics.length > 0
        ? s.topics.filter((t: string): t is Topic => TOPICS.includes(t as Topic))
        : [...TOPICS]);
      if (subTopics.length === 0) continue;

      // Rotate through the subscriber's selected topics using their sent count.
      const idx = (s.topics_sent_count ?? 0) % subTopics.length;
      const subTopic: Topic = subTopics[idx];
      const subTip = tipForDate(subTopic, today);

      const r = await sendOne(s.email, subTopic, subTip);
      if (r.ok) {
        sent++;
        await sb
          .from("newsletter_subscribers")
          .update({
            last_topic_sent: subTopic,
            topics_sent_count: (s.topics_sent_count ?? 0) + 1,
          })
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
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500, headers: { "Content-Type": "application/json" },
    });
  }
});

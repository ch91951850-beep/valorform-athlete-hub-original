// Shared daily-newsletter tip catalog, used by both the daily sender and the
// welcome/confirmation email (which includes the recipient's first tip).

export type Topic = "nutrition" | "performance" | "psychology";
export const TOPICS: Topic[] = ["nutrition", "performance", "psychology"];

export interface Tip { title: string; body: string; }

export const TIPS: Record<Topic, Tip[]> = {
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

export const TOPIC_LABEL: Record<Topic, string> = {
  nutrition: "Nutrition",
  performance: "Performance",
  psychology: "Psychology",
};

export const TOPIC_EMOJI: Record<Topic, string> = {
  nutrition: "🥗",
  performance: "💪",
  psychology: "🧠",
};

export function tipForDate(topic: Topic, d: Date): Tip {
  const pool = TIPS[topic];
  const doy = Math.floor(
    (Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) -
      Date.UTC(d.getUTCFullYear(), 0, 0)) / 86400000,
  );
  return pool[doy % pool.length];
}

/**
 * Pure rotation logic — pick the next topic for a subscriber given their
 * selected topics and how many topic emails they've already received.
 * Exported so unit tests can verify multi-topic rotation without touching Resend.
 */
export function pickNextTopic(subTopics: Topic[], sentCount: number): Topic | null {
  const filtered = subTopics.filter((t): t is Topic => TOPICS.includes(t));
  if (filtered.length === 0) return null;
  return filtered[sentCount % filtered.length];
}

export function buildTipHtml(topic: Topic, tip: Tip, unsubUrl: string, manageUrl: string): string {
  const nextTopic = TOPICS[(TOPICS.indexOf(topic) + 1) % TOPICS.length];
  return `<!doctype html><html><body style="margin:0;background:#ffffff;font-family:Arial,Helvetica,sans-serif;color:#1f2937">
  <div style="max-width:560px;margin:0 auto;padding:24px">
    <div style="font-size:13px;letter-spacing:1px;text-transform:uppercase;color:#ea580c;font-weight:700">
      ${TOPIC_EMOJI[topic]} ${TOPIC_LABEL[topic]} · Daily Tip
    </div>
    <h1 style="font-size:22px;margin:8px 0 16px;color:#0f172a">${tip.title}</h1>
    <p style="font-size:16px;line-height:1.55;margin:0 0 20px">${tip.body}</p>
    <div style="margin:24px 0;padding:16px;background:#fff7ed;border-left:4px solid #ea580c;border-radius:6px;font-size:14px;color:#7c2d12">
      Train smart today. Tomorrow's tip will be on <strong>${TOPIC_LABEL[nextTopic]}</strong>.
    </div>
    <p style="font-size:14px;color:#475569;margin:24px 0 0">— The Valorform Team</p>
    <hr style="border:none;border-top:1px solid #e2e8f0;margin:24px 0">
    <p style="font-size:12px;color:#94a3b8;line-height:1.5">
      You receive these daily because you subscribed to the Valorform newsletter.
      <a href="${manageUrl}" style="color:#ea580c">Manage topics</a> ·
      <a href="${unsubUrl}" style="color:#ea580c">Unsubscribe</a>.
    </p>
  </div></body></html>`;
}

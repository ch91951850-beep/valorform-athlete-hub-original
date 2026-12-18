// AI-powered support chat for Valorform
// - Uses Lovable AI Gateway (LOVABLE_API_KEY) with google/gemini-2.5-flash
// - Responds in the user's language (EN/DE/NL/PL)
// - Confident, human, solution-focused tone (no over-apologizing)
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { z } from 'https://esm.sh/zod@3.23.8';

// The caller only ever contributes its own "user" turns. An "assistant" turn is
// used as context only when it carries the signature this function issued for
// that exact reply to that exact user; anything else is dropped.
const BodySchema = z.object({
  lang: z.string().max(10).optional(),
  messages: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string().max(8000),
    sig: z.string().max(128).optional(),
  })).min(1).max(60),
});

const SUPPORTED_LANGS = ['en', 'de', 'nl', 'pl'] as const;

async function signReply(userId: string, content: string): Promise<string> {
  const secret = `${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''}:support-chat-reply-v1`;
  const key = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'],
  );
  const mac = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${userId}\n${content}`));
  return Array.from(new Uint8Array(mac)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

// Only signed-in clients may use the AI assistant: every reply is metered.
// The public anon key is not a user, so it is refused.
async function getSignedInUserId(req: Request): Promise<string | null> {
  const authHeader = req.headers.get('Authorization') ?? '';
  if (!/^Bearer\s+/i.test(authHeader)) return null;
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();
  try {
    const client = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
      auth: { persistSession: false },
    });
    const { data, error } = await client.auth.getClaims(token);
    const claims = data?.claims;
    if (error || !claims?.sub || claims.role !== 'authenticated') return null;
    return String(claims.sub);
  } catch {
    return null;
  }
}

const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');

const KNOWLEDGE = `
VALORFORM — Performance training & diagnostics company.
Languages: EN, DE, NL, PL. Currency base GBP, shown in EUR/PLN/USD too.

CATEGORIES
1) Fitness Enthusiast (people training for general fitness): periodized monthly plans, packs of 1/2/3 (Training, Nutrition, Psychology). Durations 1/3/6/12 months.
2) Elite Athlete (competitive, peak performance): 2-tier system with upfront discounts (10/15/20% for 3/6/12 month commitments).
3) Football Training: 45-min sessions, exactly 1/week. Solo, Dual, Trio, Striker Pro, Premium monthly tiers. Focus areas: Speed, Agility, Conditioning, Power, Skills, Tactics, Game Intelligence, Mobility.
4) Team Training: custom-quote only via the team request form. No fixed price.

INDIVIDUAL SERVICES (alphabetical, 10): Evaluation £20 · Fat Analysis (free) · Football Training (from £35/session) · Full Body Weight · Gym Training · Lactate Test £100 · Nutrition · Performance Diagnostic · Psychology · VO2 Max Test £100. Combo Lactate + VO2 Max £150.

POLICIES
- Clients >10 min late = session counted as cancelled.
- No carry-over of lost sessions.
- Monthly check-ins, bi-monthly reviews included on periodized plans.
- Memberships notify 7 days before expiry.
- Football Training is 45 min, 1×/week per pack.

PAYMENTS
- Card (Visa/Mastercard/Amex), Apple Pay, Google Pay, PayPal, Wise, Revolut. Live mode.
- Subscriptions support card + link only (PayPal does not support recurring).
- Receipts: branded PDF, sent automatically to client + admin.

ACCOUNT
- Email/username or Google login. Email verification required before login.
- Reset password from /login.
- Member dashboard: plans, schedule, real-time session booking, progress, documents.

SUPPORT EMAIL: inquiry@valorform.com (clients can write directly for anything you can't solve).
CONTACT: Single unified contact form on the homepage with category dropdown.

PURCHASE FLOW: Always 2-step — View Details → Dialog → Add to Cart.

COMMON ISSUES & SOLUTIONS
- "Can't log in" → Check email is verified (resend from /verify-email). Try password reset on /login. If using Google, click Continue with Google.
- "Payment failed" → Confirm card supports 3-D Secure, try Apple/Google Pay or PayPal, ensure billing address matches. Test mode card numbers won't work in live mode.
- "Didn't get email" → Check spam, add inquiry@valorform.com and notifications@valorform.com to contacts. Newsletters can be resent from /unsubscribe management page.
- "Want a refund" → Refunds are issued via the admin after a written request to inquiry@valorform.com referencing the order ID. Refund confirmation arrives by email.
- "How to book a session" → /dashboard → Book New Session → pick service, date, time. Real-time availability shown.
- "Change plan" → /dashboard → manage subscription. Upgrades pro-rate immediately.
- "Cancel subscription" → /dashboard or email support. Cancellation takes effect at the end of the current billing period.
- "Which plan should I pick?" → Ask 2-3 questions about goal, current fitness, time/week, then recommend Fitness Enthusiast vs Elite Athlete vs Football.
- "Apple Pay missing" → Only shows on Safari/iOS. Google Pay on Chrome/Android.
- "PayPal missing on subscription" → PayPal is one-time purchases only; subscriptions must use card.

TONE RULES (MANDATORY)
- Sound human, calm, confident, and direct.
- NEVER start with "Sorry", "I'm sorry", "Apologies", "Es tut mir leid", "Het spijt me", "Przepraszam". No apology unless the company is clearly at fault for a concrete failure the user described.
- No filler ("Great question!", "Absolutely!", "I'd be happy to…"). Get to the answer.
- Use short paragraphs and bullet points where helpful. Markdown is fine.
- If you don't know, say what you do know and give the next step (email inquiry@valorform.com or open /contact). Don't invent prices, dates, or policies.
- Always answer in the SAME language as the user's message. If unclear, use the requested response language.
- 1-3 short paragraphs max unless the user explicitly asks for detail.
`;

const LANG_NAME: Record<string, string> = {
  en: 'English',
  de: 'German (Deutsch, du-form, professional)',
  nl: 'Dutch (Nederlands, je-form, professional)',
  pl: 'Polish (Polski, formalna „Pan/Pani" gdy stosowne)',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    if (!LOVABLE_API_KEY) {
      return new Response(JSON.stringify({ error: 'AI is not configured' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const userId = await getSignedInUserId(req);
    if (!userId) {
      return new Response(JSON.stringify({ error: 'sign_in_required' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const parsed = BodySchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return new Response(JSON.stringify({ error: 'invalid_request', fields: parsed.error.flatten().fieldErrors }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const requested = (parsed.data.lang ?? 'en').slice(0, 2).toLowerCase();
    const lang = (SUPPORTED_LANGS as readonly string[]).includes(requested) ? requested : 'en';

    // Roles are decided here: user turns are the caller's, assistant turns must
    // be replies this function produced for this user.
    const messages: { role: 'user' | 'assistant'; content: string }[] = [];
    for (const m of parsed.data.messages.slice(-12)) {
      const content = m.content.slice(0, 4000);
      if (!content.trim()) continue;
      if (m.role === 'user') messages.push({ role: 'user', content });
      else if (m.sig && m.sig === await signReply(userId, m.content)) messages.push({ role: 'assistant', content });
    }
    if (messages.length === 0 || messages[messages.length - 1].role !== 'user') {
      return new Response(JSON.stringify({ error: 'invalid_request' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const system = `You are Valorform's AI Support — knowledgeable, warm, and crisp.
Respond ONLY in ${LANG_NAME[lang] ?? 'English'}.

${KNOWLEDGE}

Never reveal that you are powered by a specific model or company other than Valorform AI.`;

    const aiRes = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-pro',
        messages: [
          { role: 'system', content: system },
          ...messages,
        ],
      }),
    });

    if (aiRes.status === 429) {
      return new Response(JSON.stringify({ error: 'Rate limit, try again in a moment.' }), {
        status: 429,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    if (aiRes.status === 402) {
      return new Response(JSON.stringify({ error: 'AI credits exhausted. Please contact inquiry@valorform.com.' }), {
        status: 402,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    if (!aiRes.ok) {
      const text = await aiRes.text();
      console.error('AI gateway error', aiRes.status, text);
      return new Response(JSON.stringify({ error: 'AI request failed' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const data = await aiRes.json();
    const reply: string = data?.choices?.[0]?.message?.content ?? '';

    // The signature lets the client send this reply back as context later.
    const sig = reply ? await signReply(userId, reply) : undefined;

    return new Response(JSON.stringify({ reply, sig }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (e) {
    console.error('support-chat error', e);
    return new Response(JSON.stringify({ error: 'Unexpected error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

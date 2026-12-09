/**
 * Postbuild SSG prerender for Valorform.
 *
 * Reads dist/index.html and, for each public marketing route in ROUTES,
 * writes dist/<path>/index.html with:
 *   - route-specific <title>, <meta name="description">
 *   - self-referencing <link rel="canonical"> and og:url/og:title/og:description
 *   - a visually-hidden but crawlable <div id="seo-fallback"> containing an
 *     H1 + a rich copy paragraph specific to the route
 *
 * The React SPA still hydrates on top (#root is untouched). Result:
 * Googlebot, Bingbot, LinkedIn, Slack, Facebook and every non-JS crawler
 * see real per-page HTML on first byte — without an SSR runtime.
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { resolve, dirname, join } from "node:path";
import { ROUTE_SECTIONS } from "./route-sections";

const DIST = resolve(process.cwd(), "dist");
const SOURCE = join(DIST, "index.html");
const SITE = "https://valorform.com";

interface Route {
  path: string;
  title: string;
  description: string;
  h1: string;
  body: string;
  ogType?: "website" | "product" | "article";
}

const ROUTES: Route[] = [
  {
    path: "/blog",
    title: "Training & Nutrition Resources | Valorform Munich",
    description:
      "Evidence-based guides on VO2 max, lactate threshold training and sports nutrition from Valorform's performance coaches in Munich.",
    h1: "Resources & Training Guides",
    body: "Practical, evidence-based articles from the Valorform performance coaches in Munich: how to improve your VO2 max, how lactate thresholds (LT1 and LT2) define your training zones, and how to fuel endurance training with the right carbohydrate, protein and micronutrient targets.",
  },
  {
    path: "/blog/improve-vo2max",
    title: "How to Improve Your VO2 Max: A Data-Driven Guide",
    description:
      "Learn how VO2 max is measured, what a good score looks like, and the training that raises it in 8-12 weeks.",
    h1: "How to Improve Your VO2 Max: A Data-Driven Guide",
    body: "VO2 max is the maximum amount of oxygen your body can take in, transport and use per minute. Watch estimates can be 10-15% off; a laboratory test with breath-by-breath gas analysis gives the real value plus ventilatory thresholds VT1 and VT2. Build an aerobic base, add 4-6 x 3-5 minute intervals at 90-95% of max heart rate, keep threshold work and recover deliberately for 10-20% gains in 8-12 weeks.",
    ogType: "article",
  },
  {
    path: "/blog/lactate-threshold-training",
    title: "Lactate Threshold Training: Why LT1 and LT2 Matter",
    description:
      "What a lactate step test reveals, how LT1 and LT2 define your zones, and how to train each one.",
    h1: "Lactate Threshold Training: Why LT1 and LT2 Matter",
    body: "A lactate step test produces two anchors: LT1, the aerobic threshold at the top of easy training, and LT2, the anaerobic threshold you can hold for roughly one hour. Generic formulas misplace both by 10-20 beats per minute. Train the bulk of volume below LT1, tempo work between LT1 and LT2, cruise intervals at LT2 and short VO2 max intervals above it.",
    ogType: "article",
  },
  {
    path: "/blog/nutrition-for-endurance",
    title: "Sports Nutrition for Endurance: Carbs, Protein and Timing",
    description:
      "Practical fuelling targets for training days, race day and recovery, without fad diets.",
    h1: "Sports Nutrition for Endurance: Carbs, Protein and Timing",
    body: "Under-fuelling is more common than over-fuelling among amateur endurance athletes. Match carbohydrate to session type (3-5, 5-7 or 7-10 g/kg per day), take 1.6-2.0 g/kg protein across four meals, keep fat at 20-30% of intake and prioritise iron, vitamin D and calcium. On race day use a familiar carbohydrate-rich meal three hours before and 30-60 g of carbohydrate per hour.",
    ogType: "article",
  },
  {
    path: "/",
    title: "Valorform — Personal Training Munich | Performance Coaching",
    description:
      "Science-based personal training & athletic testing in Munich. VO2 max, lactate, body composition, football & strength programs.",
    h1: "Personal Training Munich — Science-Based Performance Coaching",
    body: "Valorform delivers science-based personal training in Munich, performance diagnostics, VO2 max testing, lactate threshold testing, body composition analysis, football coaching, sports nutrition and online coaching for fitness enthusiasts and competitive amateur athletes.",
  },
  {
    path: "/view-plans",
    title: "Coaching Plans & Pricing Munich | Valorform",
    description:
      "Compare Valorform coaching plans — periodized personal training, athletic performance and football packages in Munich and online.",
    h1: "Coaching Plans & Pricing — Munich & Online",
    body: "Browse every Valorform coaching plan: fitness enthusiast periodized programmes, elite athlete two-tier packages, football training packs and standalone diagnostics. Transparent pricing in GBP with live conversion to EUR, PLN and USD, in-person in Munich or fully online worldwide, and multilingual coaching in English, German, Polish and Dutch.",
    ogType: "product",
  },
  {
    path: "/elite-athletes",
    title: "Elite Athlete Coaching Munich | Valorform",
    description:
      "Two-tier elite athlete programme built on VO2 max, lactate and body composition data. In-person in Munich or fully online.",
    h1: "Elite Athlete Programme — Data-Driven Peak Performance",
    body: "Valorform's elite athlete pathway pairs laboratory-grade performance diagnostics with a periodized coaching block. Every mesocycle is rebuilt from your latest VO2 max, lactate threshold and body composition retest, so you train on evidence rather than guesswork. Two-tier packages with progressive upfront discounts, delivered in Munich or fully online worldwide.",
    ogType: "product",
  },
  {
    path: "/normal-people",
    title: "Fitness Program Munich — Sustainable Coaching | Valorform",
    description:
      "Build sustainable fitness habits with 1:1 coaching in Munich or online. Personalised programmes for beginners and busy professionals.",
    h1: "Fitness Enthusiasts Programme — Munich",
    body: "Sustainable 1:1 personal training for anyone starting or restarting their fitness journey. Periodized monthly plans, in-person sessions across Munich or fully online worldwide, monthly check-ins and bi-monthly reviews built around real body composition and cardiorespiratory data.",
    ogType: "product",
  },
  {
    path: "/reviews",
    title: "Client Case Studies & Reviews | Valorform Munich",
    description:
      "Real transformations from amateur athletes and fitness enthusiasts coached by Valorform in Munich and online.",
    h1: "Client Case Studies — Real, Amateur, Relatable",
    body: "Every case study features relatable amateur athletes and fitness enthusiasts — never paid pros or marathon runners. Before / after data on VO2 max, lactate thresholds, body composition and race-day performance, with a full breakdown of the coaching intervention that produced it.",
  },
  {
    path: "/areas-of-expertise",
    title: "Services & Areas of Expertise | Valorform Munich",
    description:
      "The full Valorform service catalogue: VO2 max, lactate testing, body composition, personal training, nutrition, football, psychology.",
    h1: "Services & Areas of Expertise",
    body: "Ten services in alphabetical order: Evaluation, Fat Analysis, Football Training, Full Body Weight Analysis, Gym Training, Lactate Test, Nutrition, Performance Diagnostic, Psychology and VO2 Max Test. Every service is available in-person in Munich or fully online worldwide, in English, German, Polish and Dutch.",
  },
  {
    path: "/personal-trainer-munich",
    title: "Personal Trainer München | Valorform Munich",
    description:
      "Personal Trainer in München — Leistungsdiagnostik, periodisierte Trainingspläne und 1:1 Personal Training im Studio, outdoor oder online.",
    h1: "Personal Trainer München — Science-Based Personal Training",
    body: "Als Personal Trainer in München verbindet Valorform Leistungsdiagnostik (VO2 max, Laktattest, Körperzusammensetzung) mit periodisiertem 1:1 Personal Training. Sessions im Studio, outdoor oder komplett online — auf Deutsch, Englisch, Polnisch oder Niederländisch.",
  },
  {
    path: "/categories/normal-people",
    title: "Fitness Enthusiast Plans Munich | Valorform",
    description:
      "Periodized fitness enthusiast plans in Munich and online — 1, 2 or 3-pack monthly programmes with progress check-ins.",
    h1: "Fitness Enthusiast — Periodized Monthly Plans",
    body: "Sustainable periodized coaching for everyday fitness enthusiasts. Pack 1, 2 and 3 tiers with monthly check-ins, bi-monthly reviews and full body composition tracking. Available in Munich or fully online.",
    ogType: "product",
  },
  {
    path: "/categories/elite-athletes",
    title: "Elite Athletes — Periodized Plans | Valorform Munich",
    description:
      "Elite athlete periodized plans: two-tier system with 10/15/20% upfront discounts, in-person in Munich or fully online.",
    h1: "Elite Athletes — Periodized Performance Plans",
    body: "Two-tier elite athlete plans with progressive 10%, 15% and 20% upfront discounts. Every block rebuilt on retested VO2 max, lactate threshold and body composition data. Delivered in Munich or fully online.",
    ogType: "product",
  },
  {
    path: "/categories/football-training",
    title: "Football Training Munich — Individual Coaching | Valorform",
    description:
      "Individual football coaching in Munich: Solo, Dual, Trio, Striker Pro and Premium monthly tiers. 45 minute technical sessions.",
    h1: "Football Training — Individual & Small-Group Coaching",
    body: "Valorform's individual football coaching in Munich: Solo, Dual, Trio and Striker Pro packages plus a Premium monthly tier. Every session is exactly 45 minutes, technical and tactical, with periodized progression.",
    ogType: "product",
  },
  {
    path: "/categories/athletic-training",
    title: "Athletic Training Munich | Valorform",
    description:
      "Athletic performance training in Munich and online — strength, conditioning and sport-specific coaching for competitive amateurs.",
    h1: "Athletic Training — Strength, Conditioning, Performance",
    body: "Sport-specific athletic training for competitive amateurs preparing for races, matches and events. Data-led periodization from performance diagnostics, delivered in-person in Munich or fully online worldwide.",
    ogType: "product",
  },
  {
    path: "/services/performance-diagnostic",
    title: "Performance Diagnostic Munich — Full Testing | Valorform",
    description:
      "Full performance diagnostic in Munich: VO2 max, lactate threshold, body composition and cardiorespiratory analysis in one session.",
    h1: "Performance Diagnostic — Full Athletic Assessment",
    body: "One session, complete picture: VO2 max, lactate threshold, resting metabolic rate, body composition and full cardiorespiratory analysis. Delivered at Valorform Munich with a written report and coaching interpretation.",
    ogType: "product",
  },
  {
    path: "/services/gym-training",
    title: "Personal Training Munich — Gym Coaching | Valorform",
    description:
      "1:1 gym-based personal training in Munich. Periodized programming, technique coaching and monthly progress reviews.",
    h1: "Gym Training — 1:1 Personal Training in Munich",
    body: "Gym-based personal training in Munich with periodized programming, technique coaching and monthly progress reviews. Sessions in English, German, Polish or Dutch.",
    ogType: "product",
  },
  {
    path: "/services/football-training",
    title: "Football Training Munich — 45 min Sessions | Valorform",
    description:
      "Individual football coaching in Munich — 45 minute technical and tactical sessions, 1x per week. Solo to Striker Pro tiers.",
    h1: "Football Training — 45 Minute Individual Sessions",
    body: "Technical, tactical and conditioning football coaching in Munich. Exactly 45 minutes per session, 1x per week, from Solo up to Striker Pro and Premium monthly tiers.",
    ogType: "product",
  },
  {
    path: "/services/nutrition",
    title: "Sports Nutrition Coaching Munich | Valorform",
    description:
      "Personalised sports nutrition coaching in Munich and online. Fuelling plans built on your body composition and training load.",
    h1: "Sports Nutrition Coaching",
    body: "Personalised sports nutrition built on your body composition, training load and performance goals. Monthly plans with check-ins, delivered in Munich or fully online.",
    ogType: "product",
  },
  {
    path: "/services/psychology",
    title: "Sports Psychology Coaching Munich | Valorform",
    description:
      "Sports psychology sessions in Munich and online — mental performance, confidence, focus and pre-competition preparation.",
    h1: "Sports Psychology — Mental Performance Coaching",
    body: "Mental performance coaching for athletes and fitness enthusiasts: confidence, focus, pre-competition preparation and long-term consistency. Delivered in Munich or fully online.",
    ogType: "product",
  },
  {
    path: "/services/lactate-test",
    title: "Lactate Threshold Test Munich | Valorform",
    description:
      "Lactate threshold test in Munich — precise training zones from a step protocol with a written report and coaching interpretation.",
    h1: "Lactate Threshold Test — Precise Training Zones",
    body: "Laboratory-grade lactate threshold testing at Valorform Munich. Step protocol, capillary blood analysis, LT1 and LT2 identification and a written report with training zones you can immediately use.",
    ogType: "product",
  },
  {
    path: "/services/fat-analysis",
    title: "Body Fat Analysis Munich | Valorform",
    description:
      "Precise body fat analysis in Munich — skinfold, bioimpedance and full body composition reporting.",
    h1: "Body Fat Analysis — Precise Composition Reporting",
    body: "Body fat and lean-mass analysis using skinfold and bioimpedance methodology, with a written report you can retest against monthly. Delivered at Valorform Munich.",
    ogType: "product",
  },
  {
    path: "/services/full-body-weight",
    title: "Full Body Composition Munich | Valorform",
    description:
      "Full body composition assessment in Munich — fat, lean mass, water and segmental breakdown with a written report.",
    h1: "Full Body Weight & Composition Analysis",
    body: "Complete body composition assessment at Valorform Munich: fat, lean mass, water and segmental breakdown, with a written report and coaching interpretation.",
    ogType: "product",
  },
  {
    path: "/services/vo2-max",
    title: "VO2 Max Test Munich | Valorform",
    description:
      "VO2 max test in Munich — direct laboratory measurement of aerobic capacity with a written report and training zones.",
    h1: "VO2 Max Test Munich — Direct Aerobic Capacity Measurement",
    body: "Direct laboratory VO2 max measurement at Valorform Munich using a ramp protocol. Written report with VO2 max score, age-graded percentile, ventilatory thresholds and derived training zones.",
    ogType: "product",
  },
  {
    path: "/services/evaluation",
    title: "Performance Evaluation Munich | Valorform",
    description:
      "Initial performance evaluation in Munich — full athletic assessment, testing recommendations and coaching plan.",
    h1: "Performance Evaluation — First Assessment",
    body: "Your entry point to Valorform: a full initial evaluation covering training history, movement screening, testing recommendations and a coaching plan tailored to your goals.",
    ogType: "product",
  },
  {
    path: "/guides/vo2-max",
    title: "VO2 Max Guide — Cooper Test & Calculation | Valorform",
    description:
      "Complete VO2 max guide: what it is, how it's measured, Cooper test formula, age-graded percentiles and how to improve it.",
    h1: "VO2 Max — The Complete Guide",
    body: "Everything you need to understand VO2 max: definition, direct laboratory measurement vs field estimation (Cooper test, 1.5-mile run), age-graded percentile tables and evidence-based training strategies to improve it.",
    ogType: "article",
  },
  // Legal / utility pages. These are linked from every page footer, so without their
  // own prerendered HTML they inherited the homepage canonical and were reported as
  // "Non-Indexable — Canonicalised" in Screaming Frog.
  {
    path: "/imprint",
    title: "Imprint & Legal Notice | Valorform Munich",
    description:
      "Legal notice (Impressum) for Valorform: company details, responsible person, contact address and regulatory information.",
    h1: "Imprint & Legal Notice",
    body: "Legal notice for Valorform, the science-based personal training and performance testing studio in Munich, Germany. Includes the responsible person, postal address, contact details and the information required under German law (Impressum, § 5 TMG).",
  },
  {
    path: "/terms",
    title: "Terms & Conditions | Valorform Munich",
    description:
      "Valorform terms and conditions: booking, cancellation, payment, refunds and the rules that apply to coaching and testing sessions.",
    h1: "Terms & Conditions",
    body: "The terms that apply to every Valorform coaching plan, testing session and online purchase: booking and cancellation rules, late arrival policy, payment and refund handling, plan durations and how sessions are delivered in Munich or online.",
  },
  {
    path: "/cookies",
    title: "Cookie Policy | Valorform Munich",
    description:
      "How Valorform uses cookies and analytics, which categories exist, and how you can change your consent at any time.",
    h1: "Cookie Policy",
    body: "An overview of the cookies Valorform sets: strictly necessary cookies for the shop and login, preference cookies for language and currency, and analytics cookies used to measure how the site is used. You can change or withdraw your consent at any time.",
  },
  {
    path: "/sitemap",
    title: "Sitemap — All Pages | Valorform Munich",
    description:
      "Browse every page on valorform.com: services, coaching plans, guides, resources and local Munich landing pages.",
    h1: "Sitemap — Every Page on Valorform",
    body: "A complete, human-readable index of valorform.com: all ten services, the four coaching categories, plans and pricing, VO2 max and training guides, blog resources, local Munich landing pages and legal pages.",
  },
];

function ensureDir(filePath: string) {
  const dir = dirname(filePath);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
}

function escapeAttr(v: string) {
  return v.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function escapeHtml(v: string) {
  return v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

const LOCALES = ["en", "de", "pl", "nl"] as const;
const localeHref = (locale: string | null, path: string) =>
  locale && path === "/"
    ? `${SITE}/${locale}/`
    : `${SITE}${locale ? `/${locale}` : ""}${path === "/" ? "/" : path.replace(/\/+$/, "")}`;

function rewriteHead(html: string, route: Route, locale: string | null): string {
  // Canonical points to its own URL (unprefixed for root, locale-prefixed for /en).
  const url = localeHref(locale, route.path);
  let out = html;

  // <title>
  out = out.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(route.title)}</title>`);

  // meta description (may have data-rh attr)
  out = out.replace(
    /<meta[^>]*name="description"[^>]*>/i,
    `<meta name="description" content="${escapeAttr(route.description)}" />`,
  );

  // Inject/replace canonical + og:* + twitter:* just before </head>.
  // The base index.html intentionally omits canonical/og:url/og:title/og:description
  // (Helmet emits them per-route at runtime), so we add them here for the static HTML.
  const injected =
    `\n    <link rel="canonical" href="${url}" />\n` +
    // Reciprocal hreflang set across the real localized routes (/en, /de, /pl, /nl),
    // with the unprefixed URL as x-default.
    LOCALES.map((l) => `    <link rel="alternate" hreflang="${l}" href="${localeHref(l, route.path)}" />\n`).join("") +
    `    <link rel="alternate" hreflang="x-default" href="${localeHref(null, route.path)}" />\n` +
    `    <meta property="og:url" content="${url}" />\n` +
    `    <meta property="og:title" content="${escapeAttr(route.title)}" />\n` +
    `    <meta property="og:description" content="${escapeAttr(route.description)}" />\n` +
    `    <meta property="og:type" content="${route.ogType ?? "website"}" />\n` +
    `    <meta name="twitter:title" content="${escapeAttr(route.title)}" />\n` +
    `    <meta name="twitter:description" content="${escapeAttr(route.description)}" />\n` +
    `  `;
  out = out.replace(/<\/head>/i, `${injected}</head>`);

  return out;
}

/**
 * Renders the per-route H2 + paragraph blocks from scripts/route-sections.ts.
 * These push each static page past the 200-word crawl threshold, give every page
 * descriptive <h2>s, and are written in short, plain sentences for readability.
 */
function sectionsMarkup(route: Route): string {
  const sections = ROUTE_SECTIONS[route.path] ?? [];
  if (!sections.length) return "";
  return sections
    .map(
      (s) =>
        `      <h2>${escapeHtml(s.h2)}</h2>\n      <p>${escapeHtml(s.p)}</p>\n`,
    )
    .join("");
}

function rewriteSeoFallback(html: string, route: Route): string {
  const navLinks: Array<[string, string]> = [
    ["/", "Home"],
    ["/areas-of-expertise", "Services & Areas of Expertise"],
    ["/view-plans", "Coaching Plans & Pricing"],
    ["/reviews", "Client Case Studies & Reviews"],
    ["/elite-athletes", "Elite Athletes"],
    ["/normal-people", "Fitness Enthusiasts"],
    ["/personal-trainer-munich", "Personal Trainer Munich"],
    ["/categories/normal-people", "Fitness Enthusiast Plans"],
    ["/categories/elite-athletes", "Elite Athlete Plans"],
    ["/categories/football-training", "Football Training Plans"],
    ["/categories/athletic-training", "Athletic Training Plans"],
    ["/categories/normal-people#pricing", "Fitness Enthusiast Pricing"],
    ["/categories/elite-athletes#pricing", "Elite Athlete Pricing"],
    ["/categories/football-training#pricing", "Football Training Pricing"],
    ["/categories/athletic-training#pricing", "Athletic Training Pricing"],
    ["/services/evaluation", "Evaluation"],
    ["/services/fat-analysis", "Fat Analysis"],
    ["/services/football-training", "Football Training"],
    ["/services/full-body-weight", "Full Body Weight Analysis"],
    ["/services/gym-training", "Gym Training"],
    ["/services/lactate-test", "Lactate Test"],
    ["/services/nutrition", "Nutrition"],
    ["/services/performance-diagnostic", "Performance Diagnostic"],
    ["/services/psychology", "Psychology"],
    ["/services/vo2-max", "VO2 Max Test"],
    ["/guides/vo2-max", "VO2 Max Guide"],
    ["/cookies", "Cookies"],
    ["/imprint", "Imprint"],
    ["/terms", "Terms and Conditions"],
    ["/sitemap", "HTML Sitemap"],
  ];
  const socialLinks: Array<[string, string]> = [
    ["https://www.youtube.com/@Valorform", "YouTube"],
    ["https://www.instagram.com/valorform_performance/", "Instagram"],
    ["https://www.tiktok.com/@valorform_performance", "TikTok"],
  ];
  const linkItems = [...navLinks, ...socialLinks]
    .map(([href, label]) => `<li><a href="${escapeAttr(href)}">${escapeHtml(label)}</a></li>`)
    .join("\n        ");
  const block =
    `<div id="seo-fallback" style="position:absolute;left:-10000px;top:auto;width:1px;height:1px;overflow:hidden;">\n` +
    `      <h1>${escapeHtml(route.h1)}</h1>\n` +
    `      <p>${escapeHtml(route.body)}</p>\n` +
    sectionsMarkup(route) +
    `      <img src="/logo.webp" alt="Valorform logo — science-based personal training and performance coaching in Munich" width="120" height="120" style="object-fit:contain;mix-blend-mode:screen;" />\n` +
    `      <nav aria-label="Site links"><ul>\n        ${linkItems}\n      </ul></nav>\n` +
    `    </div>`;
  return html.replace(/<div id="seo-fallback"[\s\S]*?<\/div>/i, block);
}

function main() {
  if (!existsSync(SOURCE)) {
    console.error(`[prerender] dist/index.html not found — run 'vite build' first.`);
    process.exit(1);
  }
  const template = readFileSync(SOURCE, "utf8");

  let written = 0;
  for (const route of ROUTES) {
    // Unprefixed (x-default) + the English locale route get static HTML.
    // /de, /pl and /nl are served by the SPA fallback and rendered client-side
    // in the right language, so we never ship English copy under those prefixes.
    for (const prefix of ["", "/en"]) {
      const html = rewriteSeoFallback(rewriteHead(template, route, prefix ? "en" : null), route);
      const outPath = join(DIST, `${prefix}${route.path}`.replace(/^\//, ""), "index.html");
      ensureDir(outPath);
      writeFileSync(outPath, html, "utf8");
      written++;
    }
  }
  console.log(`[prerender] wrote ${written} route HTML files.`);
}

main();

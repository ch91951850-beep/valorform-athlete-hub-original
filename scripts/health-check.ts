/**
 * Production health-check.
 *
 * Verifies that the deployed site actually serves and MOUNTS. The blank-page
 * incident (React failing to initialise) returned HTTP 200 with an empty
 * #root, so a status-code check alone is not enough: each route is fetched and
 * the HTML is asserted to contain the app shell, a single <h1>, and no
 * build-time error markers. Every route is also probed in DE / EN / PL / NL
 * (?lng=<locale>, the same parameter the i18n detector reads) so a broken
 * locale bundle is caught too.
 *
 * Usage:
 *   bun run health:check                       # checks https://valorform.com
 *   HEALTHCHECK_BASE_URL=... bun run health:check
 *
 * Exits non-zero on any failure, which makes the scheduled GitHub Action fail
 * and send the alert e-mail.
 */
const BASE = (process.env.HEALTHCHECK_BASE_URL ?? "https://valorform.com").replace(/\/$/, "");
const LOCALES = ["en", "de", "pl", "nl"];

/** Routes that must always be reachable. */
const ROUTES = [
  "/",
  "/view-plans",
  "/areas-of-expertise",
  "/services/performance-diagnostic",
  "/services/football-training",
  "/services/nutrition",
  "/categories/athletic-training",
  "/tools",
  "/benchmarks",
  "/blog",
  "/personal-trainer-munich",
  "/leistungsdiagnostik-trudering",
  "/vo2max-test-riem",
  "/personal-trainer-muenchen-ost",
  "/athletiktraining-fussball",
  "/contact",
  "/sitemap",
  "/imprint",
];

/** Static assets whose absence breaks rendering or branding. */
const ASSETS = ["/logo.webp", "/sitemap.xml", "/robots.txt"];

interface Failure {
  target: string;
  reason: string;
}

const failures: Failure[] = [];

async function get(url: string): Promise<{ status: number; body: string } | null> {
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "Valorform-HealthCheck/1.0" },
      redirect: "follow",
    });
    return { status: res.status, body: await res.text() };
  } catch (err) {
    failures.push({ target: url, reason: `network error: ${(err as Error).message}` });
    return null;
  }
}

function assertHtml(url: string, body: string) {
  const add = (reason: string) => failures.push({ target: url, reason });

  if (!/<div id="root"/.test(body)) add("app shell (#root) missing");
  if (!/<script[^>]+type="module"/.test(body)) add("no module script tag — the JS bundle is not referenced");
  const h1s = (body.match(/<h1[\s>]/g) ?? []).length;
  if (h1s === 0) add("no <h1> in the served HTML (crawlers see an empty page)");
  if (h1s > 1) add(`${h1s} <h1> elements found — exactly one is required`);
  if (!/<title>[^<]{10,}<\/title>/.test(body)) add("missing or too-short <title>");
  if (!/name="description"/.test(body)) add("missing meta description");
  if (/Cannot read properties of undefined/.test(body)) add("build error string present in HTML");
}

async function main() {
  console.log(`\nProduction health-check — ${BASE}\n`);

  for (const route of ROUTES) {
    const url = `${BASE}${route}`;
    const res = await get(url);
    if (!res) continue;
    if (res.status !== 200) {
      failures.push({ target: url, reason: `HTTP ${res.status}` });
      continue;
    }
    assertHtml(url, res.body);
    console.log(`  · ${route}`);
  }

  // Locale probes on the highest-traffic routes.
  for (const locale of LOCALES) {
    for (const route of ["/", "/services/performance-diagnostic", "/view-plans"]) {
      const url = `${BASE}${route}?lng=${locale}`;
      const res = await get(url);
      if (!res) continue;
      if (res.status !== 200) failures.push({ target: url, reason: `HTTP ${res.status}` });
      else assertHtml(url, res.body);
    }
    console.log(`  · locale ${locale.toUpperCase()} probes`);
  }

  for (const asset of ASSETS) {
    const url = `${BASE}${asset}`;
    const res = await get(url);
    if (!res) continue;
    if (res.status !== 200) failures.push({ target: url, reason: `HTTP ${res.status}` });
    else if (res.body.length < 20) failures.push({ target: url, reason: "asset is empty" });
    console.log(`  · ${asset}`);
  }

  console.log("");
  if (failures.length === 0) {
    console.log(`PASS: ${ROUTES.length} routes, ${LOCALES.length} locales and ${ASSETS.length} assets are healthy.`);
    return;
  }
  for (const f of failures) console.log(`  ✗ ${f.target} — ${f.reason}`);
  console.error(`\nFAIL: ${failures.length} health-check problems on ${BASE}.`);
  process.exit(1);
}

main();

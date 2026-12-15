/**
 * Full-text search over the text visitors actually see on every public page.
 * The index (one file per language) is written by the page export
 * (scripts/prerender-routes.ts) and downloaded only when search is opened.
 */
export interface SearchPage {
  /** Path without the language prefix, e.g. "/services/vo2-max". */
  p: string;
  /** Page heading. */
  t: string;
  /** Page description. */
  d: string;
  /** Sections as [heading, text]; the intro before the first heading has an empty heading. */
  s: Array<[string, string]>;
}

export interface SearchHit {
  path: string;
  title: string;
  heading: string;
  snippet: string;
  score: number;
}

/** Case- and accent-insensitive form: "Ernährung" matches "ernahrung", "Straße" matches "strasse". */
export const fold = (s: string): string =>
  s
    .toLowerCase()
    .replace(/ß/g, "ss")
    .replace(/ł/g, "l")
    .normalize("NFD")
    .replace(/[\u0300-\u036f\u00ad]/g, "");

export const queryTokens = (query: string): string[] => fold(query).split(/[^\p{L}\p{N}]+/u).filter(Boolean);

const cache = new Map<string, Promise<SearchPage[]>>();

export const loadSearchIndex = (lang: string): Promise<SearchPage[]> => {
  if (!cache.has(lang)) {
    const request = fetch(`/search-index/${lang}.json`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data) => (Array.isArray(data) ? (data as SearchPage[]) : Promise.reject(new Error("bad index"))));
    // A failed download may be retried the next time search opens.
    request.catch(() => cache.delete(lang));
    cache.set(lang, request);
  }
  return cache.get(lang)!;
};

const SNIPPET = 150;

const snippetAround = (text: string, tokens: string[]): string => {
  if (!text) return "";
  const folded = fold(text);
  let at = -1;
  for (const token of tokens) {
    const i = folded.indexOf(token);
    if (i !== -1 && (at === -1 || i < at)) at = i;
  }
  if (at === -1 || text.length <= SNIPPET) return text.slice(0, SNIPPET) + (text.length > SNIPPET ? "…" : "");
  let start = Math.max(0, at - 50);
  if (start > 0) {
    const space = text.indexOf(" ", start);
    start = space === -1 || space > at ? start : space + 1;
  }
  let end = Math.min(text.length, start + SNIPPET);
  if (end < text.length) {
    const space = text.lastIndexOf(" ", end);
    if (space > start + 60) end = space;
  }
  return (start > 0 ? "… " : "") + text.slice(start, end) + (end < text.length ? " …" : "");
};

const count = (haystack: string, needle: string): number => {
  let n = 0;
  for (let i = haystack.indexOf(needle); i !== -1 && n < 5; i = haystack.indexOf(needle, i + needle.length)) n++;
  return n;
};

/**
 * Every word of the query must appear somewhere on the page (page heading,
 * section headings or text). The sections holding the most of those words
 * come first, at most three per page.
 */
export const searchPages = (pages: SearchPage[], query: string, limit = 40): SearchHit[] => {
  const tokens = queryTokens(query);
  if (!tokens.length) return [];
  const phrase = tokens.join(" ");
  const hits: SearchHit[] = [];
  for (const page of pages) {
    const title = fold(page.t);
    const sections = ([["", page.d], ...page.s] as Array<[string, string]>).map(([heading, text]) => ({
      heading,
      text,
      h: fold(heading),
      body: fold(text),
    }));
    const onPage = (token: string) => title.includes(token) || sections.some((s) => s.h.includes(token) || s.body.includes(token));
    if (!tokens.every(onPage)) continue;
    const titleScore = tokens.reduce((sum, token) => sum + (title.includes(token) ? 6 : 0), 0);
    const pageHits: SearchHit[] = [];
    sections.forEach((section, index) => {
      let score = 0;
      let matched = 0;
      for (const token of tokens) {
        const inHeading = section.h.includes(token);
        const inBody = count(section.body, token);
        if (inHeading || inBody) matched++;
        score += (inHeading ? 4 : 0) + inBody;
      }
      // The page itself (its description) is always a candidate when its heading matches.
      if (!matched && !(index === 0 && titleScore)) return;
      score += matched * 3 + titleScore;
      if (matched === tokens.length) score += 4;
      if (tokens.length > 1 && (section.h.includes(phrase) || section.body.includes(phrase))) score += 5;
      pageHits.push({ path: page.p, title: page.t, heading: section.heading, snippet: snippetAround(section.text, tokens), score });
    });
    pageHits.sort((a, b) => b.score - a.score);
    hits.push(...pageHits.slice(0, 3));
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, limit);
};

/** After opening a result, bring its section into view once the page has rendered it. */
export const scrollToHeading = (heading: string, timeoutMs = 4000): void => {
  if (!heading || typeof document === "undefined") return;
  const wanted = fold(heading).replace(/\s+/g, " ").trim();
  const started = Date.now();
  const tick = () => {
    const el = Array.from(document.querySelectorAll<HTMLElement>("main h2, main h3, main h4")).find(
      (node) => fold(node.textContent || "").replace(/\s+/g, " ").trim() === wanted,
    );
    if (el) {
      el.style.scrollMarginTop = "6rem";
      el.scrollIntoView({ block: "start" });
      // A folded question is opened so the answer that matched is readable at once.
      el.querySelector<HTMLElement>('button[aria-expanded="false"]')?.click();
      return;
    }
    if (Date.now() - started < timeoutMs) window.setTimeout(tick, 150);
  };
  window.setTimeout(tick, 150);
};

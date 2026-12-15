import { marked } from "marked";

/**
 * Markdown-backed blog / resources content.
 *
 * Add a post by creating `src/content/blog/<slug>/<locale>.md` with YAML
 * frontmatter. Locales: en, de, pl, nl. If a locale file is missing the
 * English version is used as a fallback.
 *
 * Frontmatter fields:
 *   title:       H1 + <title> (keep under ~60 chars)
 *   description: meta description (< 160 chars)
 *   category:    category slug used by the sidebar filter
 *   date:        ISO date (YYYY-MM-DD) — used for sorting and Article JSON-LD
 *   excerpt:     short teaser shown in the grid
 */

export type BlogLocale = "en" | "de" | "pl" | "nl";

export interface BlogPost {
  slug: string;
  locale: BlogLocale;
  title: string;
  description: string;
  category: string;
  date: string;
  excerpt: string;
  markdown: string;
  readingMinutes: number;
  /** Answer pages checked by the coach show a "reviewed by" line and a booking box. */
  reviewed: boolean;
}

const RAW = import.meta.glob("/src/content/blog/**/*.md", {
  eager: true,
  query: "?raw",
  import: "default",
}) as Record<string, string>;

function parseFrontmatter(raw: string): { data: Record<string, string>; body: string } {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(raw);
  if (!match) return { data: {}, body: raw };
  const data: Record<string, string> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const idx = line.indexOf(":");
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    let value = line.slice(idx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    data[key] = value;
  }
  return { data, body: match[2] };
}

function buildIndex(): BlogPost[] {
  const posts: BlogPost[] = [];
  for (const [path, raw] of Object.entries(RAW)) {
    const m = /\/src\/content\/blog\/([^/]+)\/([a-z]{2})\.md$/.exec(path);
    if (!m) continue;
    const [, slug, locale] = m;
    const { data, body } = parseFrontmatter(raw);
    const words = body.split(/\s+/).filter(Boolean).length;
    posts.push({
      slug,
      locale: locale as BlogLocale,
      title: data.title ?? slug,
      description: data.description ?? "",
      category: data.category ?? "general",
      date: data.date ?? "",
      excerpt: data.excerpt ?? data.description ?? "",
      markdown: body,
      readingMinutes: Math.max(1, Math.round(words / 200)),
      reviewed: data.reviewed === "yes",
    });
  }
  return posts;
}

const ALL = buildIndex();

const normalize = (lang: string): BlogLocale => {
  const base = (lang || "en").slice(0, 2).toLowerCase();
  return (["en", "de", "pl", "nl"] as const).includes(base as BlogLocale)
    ? (base as BlogLocale)
    : "en";
};

/**
 * Publishing cadence: one post per week. Articles are written ahead of time
 * with a future `date` in their frontmatter and stay hidden until that date
 * arrives, so the site releases new content weekly rather than daily.
 */
export function isPublished(post: { date: string }, now: Date = new Date()): boolean {
  if (!post.date) return true;
  const today = now.toISOString().slice(0, 10);
  return post.date <= today;
}

/** All published posts for a locale (English fallback per slug), newest first. */
export function getPosts(lang: string): BlogPost[] {
  const locale = normalize(lang);
  const slugs = Array.from(new Set(ALL.map((p) => p.slug)));
  return slugs
    .map(
      (slug) =>
        ALL.find((p) => p.slug === slug && p.locale === locale) ??
        ALL.find((p) => p.slug === slug && p.locale === "en"),
    )
    .filter((p): p is BlogPost => Boolean(p))
    .filter((p) => isPublished(p))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getPost(slug: string, lang: string): BlogPost | undefined {
  return getPosts(lang).find((p) => p.slug === slug);
}

/** Distinct categories with post counts, for the sidebar. */
export function getCategories(lang: string): { category: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const p of getPosts(lang)) counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
  return Array.from(counts, ([category, count]) => ({ category, count })).sort((a, b) =>
    a.category.localeCompare(b.category),
  );
}

/** Same-category posts first, then newest others. */
export function getRelatedPosts(post: BlogPost, lang: string, limit = 3): BlogPost[] {
  const others = getPosts(lang).filter((p) => p.slug !== post.slug);
  const sameCat = others.filter((p) => p.category === post.category);
  const rest = others.filter((p) => p.category !== post.category);
  return [...sameCat, ...rest].slice(0, limit);
}

/** Internal article links ("/services/x") get the visitor's language prefix, so they never point at a forwarding address. */
export function localizeArticleLinks(html: string, locale: string | null): string {
  if (!locale) return html;
  return html.replace(/href="\/(?!\/|(?:en|de|pl|nl)(?:\/|"|#|\?))([^"]*)"/g, (_m, rest: string) => `href="/${locale}/${rest}"`);
}

export function renderMarkdown(md: string, locale: string | null = null): string {
  return localizeArticleLinks(marked.parse(md, { async: false }) as string, locale);
}

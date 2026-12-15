import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { SEO } from "@/components/SEO";
import { Card, CardContent } from "@/components/ui/card";
import NotFound from "@/pages/NotFound";
import { getPost, getRelatedPosts, renderMarkdown } from "@/lib/blog";
import { currentLocalePrefix } from "@/lib/locale";

const SITE = "https://valorform.com";

/** Individual blog post: readable article body, social sharing, related posts. */
export default function BlogPost() {
  const { slug = "" } = useParams();
  const { t, i18n } = useTranslation();
  const lang = i18n.language;

  const post = useMemo(() => getPost(slug, lang), [slug, lang]);
  const related = useMemo(() => (post ? getRelatedPosts(post, lang) : []), [post, lang]);
  const html = useMemo(() => (post ? renderMarkdown(post.markdown, currentLocalePrefix()) : ""), [post]);

  if (!post) return <NotFound />;

  const url = `${SITE}/blog/${post.slug}`;
  const categoryLabel = t(`blog.categories.${post.category}`, { defaultValue: post.category });

  const share = [
    { label: "X", href: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(post.title)}` },
    { label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}` },
    { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}` },
  ];

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: post.title,
      description: post.description,
      datePublished: post.date,
      dateModified: post.date,
      inLanguage: post.locale,
      articleSection: categoryLabel,
      mainEntityOfPage: url,
      author: { "@type": "Organization", name: "Valorform", url: `${SITE}/` },
      ...(post.reviewed ? { editor: { "@type": "Person", "@id": `${SITE}/#coach`, name: "Philip Owczarek", url: `${SITE}/about` } } : {}),
      publisher: { "@type": "Organization", name: "Valorform", url: `${SITE}/` },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: t("localLanding.breadcrumbHome"), item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: t("blog.heading"), item: `${SITE}/blog` },
        { "@type": "ListItem", position: 3, name: post.title, item: url },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title={post.title}
        description={post.description}
        path={`/blog/${post.slug}`}
        ogType="article"
        jsonLd={jsonLd}
      />
      <Navigation />

      <main id="main-content" className="pt-32 pb-20 px-4">
        <article className="container mx-auto max-w-3xl">
          <nav aria-label={t("localLanding.breadcrumbAria")} className="text-sm text-muted-foreground mb-6">
            <Link to="/" className="hover:text-primary">{t("localLanding.breadcrumbHome")}</Link>
            <span className="mx-2">/</span>
            <Link to="/blog" className="hover:text-primary">{t("blog.heading")}</Link>
            <span className="mx-2">/</span>
            <span>{post.title}</span>
          </nav>

          <p className="text-xs uppercase tracking-wide text-primary mb-2">{categoryLabel}</p>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">{post.title}</h1>
          <p className="text-sm text-muted-foreground mb-8">
            <time dateTime={post.date}>{post.date}</time>
            {" · "}
            {t("blog.readingTime", { minutes: post.readingMinutes })}
          </p>

          {post.reviewed && (
            <p className="mb-8 rounded-md border border-border bg-card p-4 text-sm text-muted-foreground">
              <strong className="text-foreground">{t("blog.reviewedBy")}</strong>{" "}
              <Link to="/about" className="text-primary underline underline-offset-4">Philip Owczarek</Link>
              {" — "}
              {t("blog.reviewedCredentials")}
            </p>
          )}

          <div
            className="prose prose-invert max-w-none prose-headings:text-foreground prose-p:text-muted-foreground prose-li:text-muted-foreground prose-strong:text-foreground prose-a:text-primary prose-h2:text-2xl prose-h3:text-xl"
            dangerouslySetInnerHTML={{ __html: html }}
          />

          {post.reviewed && (
            <section aria-labelledby="book-heading" className="mt-12 rounded-lg border-2 border-primary/60 bg-card p-6">
              <h2 id="book-heading" className="text-2xl font-bold text-foreground mb-2">{t("blog.bookTitle")}</h2>
              <p className="text-muted-foreground mb-4">{t("blog.bookText")}</p>
              <p className="flex flex-wrap gap-x-6 gap-y-2">
                <Link to="/contact" className="text-primary font-semibold underline underline-offset-4">{t("blog.bookCta")}</Link>
                <Link to="/view-plans" className="text-primary font-semibold underline underline-offset-4">{t("about.pricesLink")}</Link>
                <Link to="/about" className="text-primary font-semibold underline underline-offset-4">{t("about.linkLabel")}</Link>
              </p>
            </section>
          )}

          <section aria-labelledby="share-heading" className="mt-12 border-t border-border pt-6">
            <h2 id="share-heading" className="text-lg font-bold text-foreground mb-3">
              {t("blog.shareTitle")}
            </h2>
            <ul className="flex flex-wrap gap-3 text-sm">
              {share.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center rounded-md border border-border px-4 py-2 text-muted-foreground hover:text-primary hover:border-primary transition-colors"
                  >
                    {t("blog.shareOn", { network: s.label })}
                  </a>
                </li>
              ))}
            </ul>
          </section>

          {related.length > 0 && (
            <section aria-labelledby="related-heading" className="mt-12">
              <h2 id="related-heading" className="text-2xl font-bold text-foreground mb-4">
                {t("blog.relatedTitle")}
              </h2>
              <div className="grid sm:grid-cols-3 gap-4">
                {related.map((r) => (
                  <Card key={r.slug} className="bg-card border-border">
                    <CardContent className="p-4">
                      <h3 className="text-base font-semibold text-foreground mb-2">
                        <Link to={`/blog/${r.slug}`} className="hover:text-primary transition-colors">
                          {r.title}
                        </Link>
                      </h3>
                      <p className="text-xs text-muted-foreground">{r.excerpt}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          )}

          <section aria-labelledby="resources-heading" className="mt-12 border-t border-border pt-6">
            <h2 id="resources-heading" className="text-lg font-bold text-foreground mb-3">
              {t("blog.recommendedTitle")}
            </h2>
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <li><Link to="/services/vo2-max" className="text-muted-foreground hover:text-primary underline-offset-4 hover:underline">{t("footer.footerServices.lactateVO2")}</Link></li>
              <li><Link to="/services/performance-diagnostic" className="text-muted-foreground hover:text-primary underline-offset-4 hover:underline">{t("footer.localOffers.trudering")}</Link></li>
              <li><Link to="/services/nutrition" className="text-muted-foreground hover:text-primary underline-offset-4 hover:underline">{t("footer.footerServices.sportsNutrition")}</Link></li>
              <li><Link to="/view-plans" className="text-muted-foreground hover:text-primary underline-offset-4 hover:underline">{t("footer.viewPlans", { defaultValue: "Coaching plans & pricing" })}</Link></li>
            </ul>
          </section>
        </article>
      </main>

      <ScrollToTop />
      <Footer />
    </div>
  );
}

import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { SEO } from "@/components/SEO";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getPosts, getCategories } from "@/lib/blog";

/**
 * Blog / Resources index — grid of all articles with a category sidebar.
 * Content comes from Markdown files in src/content/blog (see src/lib/blog.ts).
 */
export default function Blog() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const posts = useMemo(() => getPosts(lang), [lang]);
  const categories = useMemo(() => getCategories(lang), [lang]);
  const [active, setActive] = useState<string | null>(null);

  const visible = active ? posts.filter((p) => p.category === active) : posts;
  const categoryLabel = (c: string) => t(`blog.categories.${c}`, { defaultValue: c });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: t("blog.heading"),
    description: t("blog.metaDescription"),
    url: "https://valorform.com/blog",
    blogPost: posts.map((p) => ({
      "@type": "BlogPosting",
      headline: p.title,
      description: p.description,
      datePublished: p.date,
      url: `https://valorform.com/blog/${p.slug}`,
      author: { "@type": "Organization", name: "Valorform" },
    })),
  };

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title={t("blog.metaTitle")}
        description={t("blog.metaDescription")}
        path="/blog"
        jsonLd={jsonLd}
      />
      <Navigation />

      <main id="main-content" className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <header className="mb-10">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
              {t("blog.heading")}
            </h1>
            <p className="text-lg text-muted-foreground max-w-3xl">{t("blog.intro")}</p>
          </header>

          <div className="grid lg:grid-cols-[1fr_260px] gap-10">
            {/* Article grid */}
            <div className="grid sm:grid-cols-2 gap-6">
              {visible.map((post) => (
                <Card key={post.slug} className="bg-card border-border flex flex-col">
                  <CardContent className="p-6 flex flex-col h-full">
                    <p className="text-xs uppercase tracking-wide text-primary mb-2">
                      {categoryLabel(post.category)}
                    </p>
                    <h2 className="text-xl font-bold text-foreground mb-2">
                      <Link to={`/blog/${post.slug}`} className="hover:text-primary transition-colors">
                        {post.title}
                      </Link>
                    </h2>
                    <p className="text-sm text-muted-foreground mb-4 flex-1">{post.excerpt}</p>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <time dateTime={post.date}>{post.date}</time>
                      <span>{t("blog.readingTime", { minutes: post.readingMinutes })}</span>
                    </div>
                    <Button asChild variant="outline" size="sm" className="mt-4 self-start">
                      <Link to={`/blog/${post.slug}`}>{t("blog.readMore")}</Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Sidebar */}
            <aside className="space-y-8">
              <section>
                <h2 className="text-lg font-bold text-foreground mb-3">{t("blog.categoriesTitle")}</h2>
                <ul className="space-y-2 text-sm">
                  <li>
                    <button
                      type="button"
                      onClick={() => setActive(null)}
                      className={`hover:text-primary transition-colors ${active === null ? "text-primary font-semibold" : "text-muted-foreground"}`}
                    >
                      {t("blog.allArticles")} ({posts.length})
                    </button>
                  </li>
                  {categories.map((c) => (
                    <li key={c.category}>
                      <button
                        type="button"
                        onClick={() => setActive(c.category)}
                        className={`hover:text-primary transition-colors ${active === c.category ? "text-primary font-semibold" : "text-muted-foreground"}`}
                      >
                        {categoryLabel(c.category)} ({c.count})
                      </button>
                    </li>
                  ))}
                </ul>
              </section>

              <section>
                <h2 className="text-lg font-bold text-foreground mb-3">{t("blog.popularTitle")}</h2>
                <ul className="space-y-3 text-sm">
                  {posts.slice(0, 3).map((p) => (
                    <li key={p.slug}>
                      <Link
                        to={`/blog/${p.slug}`}
                        className="text-muted-foreground hover:text-primary transition-colors"
                      >
                        {p.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>

              <section>
                <h2 className="text-lg font-bold text-foreground mb-3">{t("blog.servicesTitle")}</h2>
                <ul className="space-y-2 text-sm">
                  <li><Link to="/services/vo2-max" className="text-muted-foreground hover:text-primary">{t("footer.footerServices.lactateVO2")}</Link></li>
                  <li><Link to="/services/nutrition" className="text-muted-foreground hover:text-primary">{t("footer.footerServices.sportsNutrition")}</Link></li>
                  <li><Link to="/services/gym-training" className="text-muted-foreground hover:text-primary">{t("footer.footerServices.personalTraining")}</Link></li>
                  <li><Link to="/personal-trainer-munich" className="text-muted-foreground hover:text-primary">{t("footer.localOffers.trainerMunich")}</Link></li>
                </ul>
              </section>
            </aside>
          </div>
        </div>
      </main>

      <ScrollToTop />
      <Footer />
    </div>
  );
}

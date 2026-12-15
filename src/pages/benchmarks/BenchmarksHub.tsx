import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { SEO } from "@/components/SEO";
import { Card, CardContent } from "@/components/ui/card";
import { BENCHMARKS, BENCHMARK_CATEGORIES, benchmarksByCategory } from "@/lib/benchmarks/registry";

const SITE = "https://valorform.com";

/** Benchmarks & standards hub — index of every standards table in the registry. */
export default function BenchmarksHub() {
  const { t } = useTranslation();

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: t("benchmarks.hub.metaTitle"),
      description: t("benchmarks.hub.metaDescription"),
      url: `${SITE}/benchmarks`,
      hasPart: BENCHMARKS.map((b) => ({
        "@type": "Dataset",
        name: t(`benchmarks.items.${b.slug}.name`),
        description: t(`benchmarks.items.${b.slug}.tagline`),
        url: `${SITE}/benchmarks/${b.slug}`,
        license: "https://creativecommons.org/licenses/by/4.0/",
        isAccessibleForFree: true,
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: t("nav.home"), item: SITE },
        { "@type": "ListItem", position: 2, name: t("benchmarks.hub.heading"), item: `${SITE}/benchmarks` },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title={t("benchmarks.hub.metaTitle")}
        description={t("benchmarks.hub.metaDescription")}
        path="/benchmarks"
        jsonLd={jsonLd}
      />
      <Navigation />

      <main id="main-content" className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground mb-6">
            <ol className="flex flex-wrap items-center gap-2">
              <li><Link to="/" className="hover:text-primary">{t("nav.home")}</Link></li>
              <li aria-hidden>/</li>
              <li className="text-foreground">{t("benchmarks.hub.heading")}</li>
            </ol>
          </nav>

          <header className="mb-10">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
              {t("benchmarks.hub.heading")}
            </h1>
            <p className="text-lg text-muted-foreground max-w-3xl">{t("benchmarks.hub.intro")}</p>
          </header>

          {BENCHMARK_CATEGORIES.map((c) => {
            const list = benchmarksByCategory(c);
            if (!list.length) return null;
            return (
              <section key={c} className="mb-12">
                <h2 className="text-2xl font-bold text-foreground mb-4">{t(`benchmarks.categories.${c}`)}</h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {list.map((b) => (
                    <Card key={b.slug} className="bg-card border-border hover:border-primary transition-colors">
                      <CardContent className="p-6">
                        <div className="text-3xl mb-3" aria-hidden>{b.icon}</div>
                        <h3 className="text-lg font-bold text-foreground mb-2">
                          <Link to={`/benchmarks/${b.slug}`} className="hover:text-primary">
                            {t(`benchmarks.items.${b.slug}.name`)}
                          </Link>
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {t(`benchmarks.items.${b.slug}.tagline`)}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </section>
            );
          })}

          <section className="mt-4 max-w-3xl">
            <h2 className="text-2xl font-bold text-foreground mb-3">{t("benchmarks.hub.whyTitle")}</h2>
            <p className="text-muted-foreground leading-relaxed mb-6">{t("benchmarks.hub.whyBody")}</p>
            <h2 className="text-2xl font-bold text-foreground mb-3">{t("benchmarks.hub.howTitle")}</h2>
            <p className="text-muted-foreground leading-relaxed">{t("benchmarks.hub.howBody")}</p>
            <p className="mt-6">
              <Link to="/tools" className="text-primary hover:underline">{t("benchmarks.labels.toTools")}</Link>
            </p>
          </section>
        </div>
      </main>

      <ScrollToTop />
      <Footer />
    </div>
  );
}

import { Link, useParams, Navigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { getBenchmark } from "@/lib/benchmarks/registry";
import { getPost } from "@/lib/blog";

const SITE = "https://valorform.com";

interface Faq { q: string; a: string }

/** Generic renderer for every benchmark/standards page. */
export default function BenchmarkPage() {
  const { slug = "" } = useParams();
  const { t, i18n } = useTranslation();
  const bench = getBenchmark(slug);

  if (!bench) return <Navigate to="/benchmarks" replace />;

  const base = `benchmarks.items.${bench.slug}`;
  const name = t(`${base}.name`);
  const faqRaw = t(`${base}.faq`, { returnObjects: true, defaultValue: [] });
  const faqs: Faq[] = Array.isArray(faqRaw) ? (faqRaw as Faq[]) : [];
  const path = `/benchmarks/${bench.slug}`;

  const jsonLd: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "Dataset",
      name: t(`${base}.metaTitle`),
      description: t(`${base}.metaDescription`),
      url: `${SITE}${path}`,
      creator: { "@type": "Organization", name: "Valorform", url: SITE },
      license: "https://creativecommons.org/licenses/by/4.0/",
      isAccessibleForFree: true,
      variableMeasured: bench.tables.map((tb) => ({
        "@type": "PropertyValue",
        name: t(`benchmarks.tables.${tb.key}`),
        unitText: tb.unit,
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: t("nav.home"), item: SITE },
        { "@type": "ListItem", position: 2, name: t("benchmarks.hub.heading"), item: `${SITE}/benchmarks` },
        { "@type": "ListItem", position: 3, name, item: `${SITE}${path}` },
      ],
    },
  ];

  if (faqs.length) {
    jsonLd.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    });
  }

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title={t(`${base}.metaTitle`)}
        description={t(`${base}.metaDescription`)}
        path={path}
        ogType="article"
        jsonLd={jsonLd}
      />
      <Navigation />

      <main id="main-content" className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-5xl">
          <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground mb-6">
            <ol className="flex flex-wrap items-center gap-2">
              <li><Link to="/" className="hover:text-primary">{t("nav.home")}</Link></li>
              <li aria-hidden>/</li>
              <li><Link to="/benchmarks" className="hover:text-primary">{t("benchmarks.hub.heading")}</Link></li>
              <li aria-hidden>/</li>
              <li className="text-foreground">{name}</li>
            </ol>
          </nav>

          <header className="mb-8">
            <div className="text-4xl mb-3" aria-hidden>{bench.icon}</div>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">{name}</h1>
            <p className="text-lg text-muted-foreground max-w-3xl">{t(`${base}.intro`)}</p>
          </header>

          {bench.tables.map((tb) => (
            <section key={tb.key} className="mb-12">
              <h2 className="text-2xl font-bold text-foreground mb-2">{t(`benchmarks.tables.${tb.key}`)}</h2>
              <p className="text-sm text-muted-foreground mb-4">
                {tb.higherIsBetter ? t("benchmarks.labels.higherBetter") : t("benchmarks.labels.lowerBetter")}
                {" · "}
                {t("benchmarks.labels.unit")}: {tb.unit}
              </p>
              <div className="overflow-x-auto rounded-xl border border-border">
                <table className="w-full text-sm">
                  <caption className="sr-only">
                    {name} — {t(`benchmarks.tables.${tb.key}`)}
                  </caption>
                  <thead className="bg-muted/40">
                    <tr>
                      <th scope="col" className="text-left p-3 font-semibold text-foreground whitespace-nowrap">
                        {tb.rowKind === "age" ? t("benchmarks.labels.group") : t("benchmarks.labels.position")}
                      </th>
                      {tb.levels.map((l) => (
                        <th key={l} scope="col" className="text-right p-3 font-semibold text-foreground whitespace-nowrap">
                          {t(`benchmarks.levels.${l}`)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {tb.rows.map((r) => (
                      <tr key={r.key} className="border-t border-border">
                        <th scope="row" className="text-left p-3 font-medium text-foreground whitespace-nowrap">
                          {tb.rowKind === "age"
                            ? t(`benchmarks.groups.${r.key}`)
                            : t(`benchmarks.positions.${r.key}`)}
                        </th>
                        {r.values.map((v, i) => (
                          <td key={i} className="p-3 text-right text-muted-foreground whitespace-nowrap tabular-nums">
                            {v} {tb.unit}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ))}

          <section className="mb-12 max-w-3xl">
            <h2 className="text-2xl font-bold text-foreground mb-3">{t("benchmarks.labels.methodTitle")}</h2>
            <p className="text-muted-foreground leading-relaxed whitespace-pre-line">{t(`${base}.method`)}</p>
          </section>

          <section className="mb-12 max-w-3xl">
            <h2 className="text-2xl font-bold text-foreground mb-3">{t("benchmarks.labels.improveTitle")}</h2>
            <p className="text-muted-foreground leading-relaxed whitespace-pre-line">{t(`${base}.improve`)}</p>
          </section>

          {faqs.length > 0 && (
            <section className="mb-12 max-w-3xl">
              <h2 className="text-2xl font-bold text-foreground mb-4">{t("benchmarks.labels.faqTitle")}</h2>
              <div className="space-y-6">
                {faqs.map((f, i) => (
                  <div key={i}>
                    <h3 className="text-lg font-semibold text-foreground mb-1">{f.q}</h3>
                    <p className="text-muted-foreground leading-relaxed">{f.a}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          <div className="grid gap-8 sm:grid-cols-3 mb-12">
            <div>
              <h2 className="text-xl font-bold text-foreground mb-3">{t("benchmarks.labels.relatedTools")}</h2>
              <ul className="space-y-2 text-sm">
                {bench.relatedTools.map((s) => (
                  <li key={s}>
                    <Link to={`/tools/${s}`} className="text-muted-foreground hover:text-primary">
                      {t(`tools.items.${s}.name`)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground mb-3">{t("benchmarks.labels.relatedServices")}</h2>
              <ul className="space-y-2 text-sm">
                {bench.relatedServices.map((s) => (
                  <li key={s}>
                    <Link to={`/services/${s}`} className="text-muted-foreground hover:text-primary">
                      {t(`tools.serviceNames.${s}`)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground mb-3">{t("benchmarks.labels.relatedArticles")}</h2>
              <ul className="space-y-2 text-sm">
                {bench.relatedPosts.map((p) => {
                  const post = getPost(p, i18n.language);
                  if (!post) return null;
                  return (
                    <li key={p}>
                      <Link to={`/blog/${p}`} className="text-muted-foreground hover:text-primary">
                        {post.title}
                      </Link>
                    </li>
                  );
                })}
                <li>
                  <Link to="/benchmarks" className="text-primary hover:underline">
                    {t("benchmarks.labels.backToHub")}
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <section className="rounded-xl border-2 border-primary p-8 text-center">
            <h2 className="text-2xl font-bold text-primary mb-3">{t("benchmarks.labels.ctaTitle")}</h2>
            <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">{t("benchmarks.labels.ctaBody")}</p>
            <Button asChild size="lg" className="shadow-accent-glow">
              <Link to="/services/performance-diagnostic">{t("benchmarks.labels.ctaButton")}</Link>
            </Button>
          </section>
        </div>
      </main>

      <ScrollToTop />
      <Footer />
    </div>
  );
}

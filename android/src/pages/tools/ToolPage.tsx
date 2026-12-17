import { useMemo, useState } from "react";
import { Link, useParams, Navigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { SEO } from "@/components/SEO";
import { ServiceFaq, type FaqItem } from "@/components/ServiceFaq";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getTool, TOOLS, TOOL_TABLES, toolTableRows } from "@/lib/tools/registry";
import { getPosts } from "@/lib/blog";

const SITE = "https://valorform.com";

/**
 * Generic calculator page. One component renders every tool in the registry,
 * so new calculators need no new page, route or layout work.
 */
export default function ToolPage() {
  const { slug } = useParams();
  const tool = getTool(slug);
  const { t, i18n } = useTranslation();

  const [values, setValues] = useState<Record<string, number | string>>(() =>
    Object.fromEntries((tool?.fields ?? []).map((f) => [f.key, f.defaultValue])),
  );

  const output = useMemo(() => (tool ? tool.compute(values) : null), [tool, values]);
  const posts = useMemo(() => getPosts(i18n.language), [i18n.language]);

  if (!tool) return <Navigate to="/tools" replace />;

  const key = `tools.items.${tool.slug}`;
  const path = `/tools/${tool.slug}`;
  const faq = (t(`${key}.faq`, { returnObjects: true, defaultValue: [] }) as FaqItem[]) || [];
  const name = t(`${key}.name`);

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name,
      url: `${SITE}${path}`,
      applicationCategory: "HealthApplication",
      operatingSystem: "Web",
      description: t(`${key}.metaDescription`),
      offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
      publisher: { "@type": "Organization", name: "Valorform", url: SITE },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: t("nav.home"), item: SITE },
        { "@type": "ListItem", position: 2, name: t("tools.hub.heading"), item: `${SITE}/tools` },
        { "@type": "ListItem", position: 3, name, item: `${SITE}${path}` },
      ],
    },
  ];

  const tableRows = toolTableRows(tool);
  const tableField = tool.fields.find((f) => f.key === TOOL_TABLES[tool.slug]?.vary);
  const matchingService = tool.relatedServices[0];

  const relatedTools = TOOLS.filter((x) => x.slug !== tool.slug).slice(0, 3);

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title={t(`${key}.metaTitle`)}
        description={t(`${key}.metaDescription`)}
        path={path}
        jsonLd={jsonLd}
      />
      <Navigation />

      <main id="main-content" className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground mb-6">
            <ol className="flex flex-wrap items-center gap-2">
              <li><Link to="/" className="hover:text-primary">{t("nav.home")}</Link></li>
              <li aria-hidden>/</li>
              <li><Link to="/tools" className="hover:text-primary">{t("tools.hub.heading")}</Link></li>
              <li aria-hidden>/</li>
              <li className="text-foreground">{name}</li>
            </ol>
          </nav>

          <header className="mb-8">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
              <span aria-hidden className="mr-3">{tool.icon}</span>{t(`${key}.h1`)}
            </h1>
            <p className="text-lg text-muted-foreground">{t(`${key}.intro`)}</p>
          </header>

          <div className="grid md:grid-cols-2 gap-6">
            <Card className="bg-card border-border">
              <CardContent className="p-6 space-y-4">
                <h2 className="text-xl font-bold text-foreground">{t("tools.yourData")}</h2>
                {tool.fields.map((f) => (
                  <div key={f.key} className="space-y-1.5">
                    <Label htmlFor={`f-${f.key}`} className="text-sm text-muted-foreground">
                      {t(`tools.fields.${f.key}`)}{f.unit ? ` (${f.unit})` : ""}
                    </Label>
                    {f.type === "select" ? (
                      <select
                        id={`f-${f.key}`}
                        className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm text-foreground"
                        value={String(values[f.key])}
                        onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
                      >
                        {(f.options ?? []).map((o) => (
                          <option key={o} value={o}>{t(`tools.options.${o}`)}</option>
                        ))}
                      </select>
                    ) : (
                      <Input
                        id={`f-${f.key}`}
                        type="number"
                        inputMode="decimal"
                        min={f.min}
                        max={f.max}
                        step={f.step ?? 1}
                        value={String(values[f.key])}
                        onChange={(e) =>
                          setValues((v) => ({ ...v, [f.key]: e.target.value === "" ? "" : Number(e.target.value) }))
                        }
                      />
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardContent className="p-6">
                <h2 className="text-xl font-bold text-foreground mb-4">{t("tools.yourResult")}</h2>
                <dl className="space-y-3">
                  {output?.results.map((r) => (
                    <div key={r.labelKey} className="flex items-baseline justify-between gap-4 border-b border-border pb-2">
                      <dt className="text-sm text-muted-foreground">{t(`tools.results.${r.labelKey}`)}</dt>
                      <dd className="text-2xl font-bold text-primary whitespace-nowrap">
                        {r.value}{r.unit ? <span className="text-base ml-1">{r.unit}</span> : null}
                      </dd>
                    </div>
                  ))}
                </dl>
                {output ? (
                  <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
                    {t(`${key}.advice.${output.adviceKey}`)}
                  </p>
                ) : null}
              </CardContent>
            </Card>
          </div>

          {tableRows && tableField ? (
            <section className="mt-12">
              <h2 className="text-3xl font-bold text-foreground mb-2">{t("tools.tableTitle")}</h2>
              <p className="text-sm text-muted-foreground mb-4">{t("tools.tableNote")}</p>
              <div className="overflow-x-auto rounded-xl border border-border">
                <table className="w-full text-sm">
                  <caption className="sr-only">{name} — {t("tools.tableTitle")}</caption>
                  <thead className="bg-muted/40">
                    <tr>
                      <th scope="col" className="text-left p-3 font-semibold text-foreground">
                        {t(`tools.fields.${tableField.key}`)}{tableField.unit ? ` (${tableField.unit})` : ""}
                      </th>
                      {tableRows[0].results.map((r) => (
                        <th key={r.labelKey} scope="col" className="text-right p-3 font-semibold text-foreground">
                          {t(`tools.results.${r.labelKey}`)}{r.unit ? ` (${r.unit})` : ""}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {tableRows.map((row) => (
                      <tr key={row.input} className="border-t border-border">
                        <th scope="row" className="text-left p-3 font-medium text-foreground whitespace-nowrap tabular-nums">{row.input}</th>
                        {row.results.map((r) => (
                          <td key={r.labelKey} className="p-3 text-right text-muted-foreground whitespace-nowrap tabular-nums">{r.value}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ) : null}

          <section className="mt-12">
            <h2 className="text-3xl font-bold text-foreground mb-4">{t("tools.howItWorks")}</h2>
            <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
              {t(`${key}.explanation`)}
            </p>
          </section>

          {tool.slug === "training-load-calculator" ? (
            <section className="mt-8 rounded-xl border border-border bg-card p-6">
              <h2 className="text-2xl font-bold text-foreground mb-2">{t("tools.trainingLog.title")}</h2>
              <p className="text-muted-foreground mb-4">{t("tools.trainingLog.description")}</p>
              <a
                href="/training-load-log-template.csv"
                download
                className="inline-flex items-center rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground hover:bg-primary/90"
              >
                {t("tools.trainingLog.download")}
              </a>
            </section>
          ) : null}

          <section className="mt-12 rounded-xl border border-primary/30 bg-primary/5 p-6 text-center">
            <h2 className="text-2xl font-bold text-foreground mb-2">{t("tools.ctaTitle")}</h2>
            <p className="text-muted-foreground mb-4">{t("tools.ctaBody")}</p>
            <div className="flex flex-wrap justify-center gap-3">
              {matchingService ? (
                <Button asChild>
                  <Link to={`/services/${matchingService}`}>{t("tools.matchingService", { service: t(`tools.serviceNames.${matchingService}`) })}</Link>
                </Button>
              ) : null}
              <Button asChild variant="outline"><Link to="/view-plans">{t("tools.ctaPrimary")}</Link></Button>
              <Button asChild variant="outline"><Link to="/#contact">{t("tools.ctaSecondary")}</Link></Button>
            </div>
          </section>

          <ServiceFaq items={faq} idPrefix={tool.slug} />

          <section className="mt-12 grid md:grid-cols-3 gap-6">
            <div>
              <h2 className="text-xl font-bold text-foreground mb-3">{t("tools.relatedServices")}</h2>
              <ul className="space-y-2 text-sm">
                {tool.relatedServices.map((s) => (
                  <li key={s}>
                    <Link to={`/services/${s}`} className="text-muted-foreground hover:text-primary">
                      {t(`tools.serviceNames.${s}`)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground mb-3">{t("tools.relatedArticles")}</h2>
              <ul className="space-y-2 text-sm">
                {tool.relatedPosts.map((p) => {
                  const post = posts.find((x) => x.slug === p);
                  return post ? (
                    <li key={p}>
                      <Link to={`/blog/${p}`} className="text-muted-foreground hover:text-primary">{post.title}</Link>
                    </li>
                  ) : null;
                })}
                <li><Link to="/blog" className="text-muted-foreground hover:text-primary">{t("tools.allArticles")}</Link></li>
              </ul>
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground mb-3">{t("tools.otherTools")}</h2>
              <ul className="space-y-2 text-sm">
                {relatedTools.map((x) => (
                  <li key={x.slug}>
                    <Link to={`/tools/${x.slug}`} className="text-muted-foreground hover:text-primary">
                      {t(`tools.items.${x.slug}.name`)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      </main>

      <ScrollToTop />
      <Footer />
    </div>
  );
}

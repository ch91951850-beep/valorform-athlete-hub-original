import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { SEO } from "@/components/SEO";
import { Card, CardContent } from "@/components/ui/card";
import { TOOLS, TOOL_CATEGORIES, toolsByCategory } from "@/lib/tools/registry";

const SITE = "https://valorform.com";

/** Tools & Resources hub — index of every calculator in the registry. */
export default function ToolsHub() {
  const { t } = useTranslation();

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: t("tools.hub.metaTitle"),
      description: t("tools.hub.metaDescription"),
      url: `${SITE}/tools`,
      hasPart: TOOLS.map((x) => ({
        "@type": "WebApplication",
        name: t(`tools.items.${x.slug}.name`),
        url: `${SITE}/tools/${x.slug}`,
        applicationCategory: "HealthApplication",
        operatingSystem: "Web",
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: t("nav.home"), item: SITE },
        { "@type": "ListItem", position: 2, name: t("tools.hub.heading"), item: `${SITE}/tools` },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title={t("tools.hub.metaTitle")}
        description={t("tools.hub.metaDescription")}
        path="/tools"
        jsonLd={jsonLd}
      />
      <Navigation />

      <main id="main-content" className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground mb-6">
            <ol className="flex flex-wrap items-center gap-2">
              <li><Link to="/" className="hover:text-primary">{t("nav.home")}</Link></li>
              <li aria-hidden>/</li>
              <li className="text-foreground">{t("tools.hub.heading")}</li>
            </ol>
          </nav>

          <header className="mb-10">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">{t("tools.hub.heading")}</h1>
            <p className="text-lg text-muted-foreground max-w-3xl">{t("tools.hub.intro")}</p>
          </header>

          {TOOL_CATEGORIES.map((c) => {
            const list = toolsByCategory(c);
            if (!list.length) return null;
            return (
              <section key={c} className="mb-12">
                <h2 className="text-2xl font-bold text-foreground mb-4">{t(`tools.categories.${c}`)}</h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {list.map((x) => (
                    <Card key={x.slug} className="bg-card border-border hover:border-primary transition-colors">
                      <CardContent className="p-6">
                        <div className="text-3xl mb-3" aria-hidden>{x.icon}</div>
                        <h3 className="text-lg font-bold text-foreground mb-2">
                          <Link to={`/tools/${x.slug}`} className="hover:text-primary">
                            {t(`tools.items.${x.slug}.name`)}
                          </Link>
                        </h3>
                        <p className="text-sm text-muted-foreground">{t(`tools.items.${x.slug}.tagline`)}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </section>
            );
          })}

          <section className="mt-4">
            <h2 className="text-2xl font-bold text-foreground mb-3">{t("tools.hub.whyTitle")}</h2>
            <p className="text-muted-foreground leading-relaxed max-w-3xl">{t("tools.hub.whyBody")}</p>
          </section>
        </div>
      </main>

      <ScrollToTop />
      <Footer />
    </div>
  );
}

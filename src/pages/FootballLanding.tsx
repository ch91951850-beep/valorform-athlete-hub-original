import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { ServiceFaq, type FaqItem } from "@/components/ServiceFaq";
import { ServiceVisitInfo } from "@/components/ServiceVisitInfo";
import { ServiceKeyFacts, useCoreFaqs } from "@/components/ServiceKeyFacts";
import { FootballAmateurLinks } from "@/components/FootballAmateurLinks";
import { FOOTBALL_PAGES, type FootballPageKey } from "@/lib/footballPages";

/** One data-driven page for each football topic aimed at adult amateur players. */
export default function FootballLanding({ page }: { page: FootballPageKey }) {
  const { t } = useTranslation();
  const coreFaqs = useCoreFaqs("football");
  const { slug } = FOOTBALL_PAGES.find((p) => p.key === page)!;
  const base = `footballPages.pages.${page}`;
  const path = `/${slug}`;
  const h1 = t(`${base}.h1`);
  const sections = t(`${base}.sections`, { returnObjects: true }) as Array<{ h: string; p: string }>;
  const faqs = [...(t(`${base}.faq`, { returnObjects: true }) as FaqItem[]), ...coreFaqs.slice(-2)];

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: h1,
      serviceType: "Football Coaching",
      description: t(`${base}.description`),
      url: `https://valorform.com${path}`,
      areaServed: { "@type": "City", name: "Munich" },
      audience: { "@type": "Audience", audienceType: "Adult amateur football players" },
      provider: { "@type": "LocalBusiness", name: "Valorform" },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: t("nav.home"), item: "https://valorform.com/" },
        { "@type": "ListItem", position: 2, name: t("tools.serviceNames.football-training"), item: "https://valorform.com/services/football-training" },
        { "@type": "ListItem", position: 3, name: t(`${base}.linkLabel`), item: `https://valorform.com${path}` },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <SEO title={t(`${base}.title`)} description={t(`${base}.description`)} path={path} jsonLd={jsonLd} />
      <Navigation />
      <main id="main-content">
        <article className="pt-32 px-4">
          <div className="container mx-auto max-w-4xl">
            <nav aria-label={t("localLanding.breadcrumbAria")} className="text-sm text-muted-foreground mb-6">
              <Link to="/" className="hover:text-primary">{t("nav.home")}</Link>
              <span className="mx-2">/</span>
              <Link to="/services/football-training" className="hover:text-primary">{t("tools.serviceNames.football-training")}</Link>
              <span className="mx-2">/</span>
              <span>{t(`${base}.linkLabel`)}</span>
            </nav>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">{h1}</h1>
            <p className="text-lg text-muted-foreground mb-10 leading-relaxed">{t(`${base}.intro`)}</p>
            {sections.map((section) => (
              <section key={section.h} className="mb-8">
                <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3">{section.h}</h2>
                <p className="text-muted-foreground leading-relaxed text-base md:text-lg">{section.p}</p>
              </section>
            ))}
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg"><Link to="/#contact">{t("visit.contactLink")}</Link></Button>
              <Button asChild variant="outline" size="lg"><Link to="/services/football-training">{t("footballPages.ctaService")}</Link></Button>
              <Button asChild variant="outline" size="lg"><Link to="/contact">{t("contactPage.navLabel")}</Link></Button>
            </div>
          </div>
        </article>
        <ServiceKeyFacts service="football" />
        <ServiceVisitInfo service={`football_${page}`} />
        <ServiceFaq title={t("localLanding.faqTitle")} items={faqs} idPrefix={slug} />
        <FootballAmateurLinks current={page} />
      </main>
      <ScrollToTop />
      <Footer />
    </div>
  );
}

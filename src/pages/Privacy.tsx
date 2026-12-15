import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";

export default function Privacy() {
  const { t } = useTranslation();
  const sections = t("privacy.sections", { returnObjects: true }) as Array<{ title: string; text: string }>;
  return (
    <div className="min-h-screen bg-background">
      <SEO title={`${t("auditSeo.privacyTitle")} | ${t("auditSeo.legalSuffix")}`} description={t("auditSeo.privacyDescription")} path="/privacy" />
      <Navigation />
      <main id="main-content" className="container max-w-4xl mx-auto px-4 pt-32 pb-20">
        <h1 className="text-4xl md:text-5xl font-bold mb-10">{t("auditSeo.privacyTitle")}</h1>
        <div className="space-y-8">
          {sections.map((section, index) => (
            <section key={section.title}>
              <h2 className="text-2xl font-semibold text-primary mb-3">{section.title}</h2>
              <p className="text-muted-foreground leading-relaxed whitespace-pre-line">{section.text}</p>
              {index === 4 && <a href="https://lovable.dev/privacy" className="text-primary underline">{t("privacy.providerLink")}</a>}
            </section>
          ))}
          <Link to="/cookies" className="inline-block text-primary underline">{t("cookies.managing.title")}</Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}

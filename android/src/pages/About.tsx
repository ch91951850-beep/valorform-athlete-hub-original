import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { SEO } from "@/components/SEO";
import { Card, CardContent } from "@/components/ui/card";
import { KeyServiceLinks } from "@/components/KeyServiceLinks";
import { GOOGLE_PROFILE_URL } from "@/lib/googleProfile";

/** Qualifications exactly as the coach stated them; nothing is added here. */
export const COACH = {
  name: "Philip Owczarek",
  credentialKeys: ["associate", "bachelor", "cimspa", "issa"] as const,
};

/** About / team page: who coaches, with which qualifications, and where. */
export default function About() {
  const { t } = useTranslation();
  const steps = t("about.howSteps", { returnObjects: true }) as string[];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: t("about.h1"),
    mainEntity: {
      "@type": "Person",
      "@id": "https://valorform.com/#coach",
      name: COACH.name,
      jobTitle: t("about.coachRole"),
      worksFor: { "@type": "LocalBusiness", name: "Valorform" },
      hasCredential: COACH.credentialKeys.map((key) => ({
        "@type": "EducationalOccupationalCredential",
        name: t(`about.credentials.${key}`),
      })),
    },
  };

  return (
    <div className="min-h-screen bg-background">
      <SEO title={t("about.seoTitle")} description={t("about.seoDescription")} path="/about" jsonLd={jsonLd} breadcrumbName={t("about.breadcrumb")} />
      <Navigation />
      <main id="main-content" className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl space-y-10">
          <header>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">{t("about.h1")}</h1>
            <p className="text-lg text-muted-foreground leading-relaxed">{t("about.intro")}</p>
          </header>

          <section aria-labelledby="about-coach">
            <h2 id="about-coach" className="text-3xl font-bold text-foreground mb-4">{t("about.coachHeading")}</h2>
            <Card className="bg-card border-border">
              <CardContent className="p-6 md:p-8">
                <h3 className="text-2xl font-bold text-primary">{COACH.name}</h3>
                <p className="text-foreground font-medium mb-4">{t("about.coachRole")}</p>
                <p className="text-muted-foreground leading-relaxed mb-5">{t("about.coachBio")}</p>
                <h4 className="font-semibold text-foreground mb-2">{t("about.credentialsHeading")}</h4>
                <ul className="list-disc pl-6 space-y-1 text-muted-foreground mb-5">
                  {COACH.credentialKeys.map((key) => (
                    <li key={key}>{t(`about.credentials.${key}`)}</li>
                  ))}
                </ul>
                <h4 className="font-semibold text-foreground mb-2">{t("about.experienceHeading")}</h4>
                <p className="text-muted-foreground mb-5">{t("about.experienceText")}</p>
                <h4 className="font-semibold text-foreground mb-2">{t("about.membershipsHeading")}</h4>
                <p className="text-muted-foreground">{t("about.membershipsText")}</p>
              </CardContent>
            </Card>
          </section>

          <section aria-labelledby="about-how">
            <h2 id="about-how" className="text-3xl font-bold text-foreground mb-4">{t("about.howHeading")}</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">{t("about.howIntro")}</p>
            <ol className="list-decimal pl-6 space-y-2 text-muted-foreground">
              {steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="about-studio">
            <h2 id="about-studio" className="text-3xl font-bold text-foreground mb-4">{t("about.studioHeading")}</h2>
            <p className="text-muted-foreground leading-relaxed mb-2">{t("about.studioText")}</p>
            <address className="not-italic text-foreground mb-2">Valorform, Adalbert-Stifter-Str. 13, 85540 Haar-Ottendichl</address>
            <p className="text-muted-foreground">{t("about.hoursText")}</p>
          </section>

          <section aria-labelledby="about-trust">
            <h2 id="about-trust" className="text-3xl font-bold text-foreground mb-4">{t("about.trustHeading")}</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">{t("about.trustText")}</p>
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              <li><Link to="/reviews" className="text-primary font-semibold underline underline-offset-4">{t("about.caseStudiesLink")}</Link></li>
              <li><a href={GOOGLE_PROFILE_URL} target="_blank" rel="noopener noreferrer" className="text-primary font-semibold underline underline-offset-4">{t("about.googleLink")}</a></li>
              <li><Link to="/view-plans" className="text-primary font-semibold underline underline-offset-4">{t("about.pricesLink")}</Link></li>
              <li><Link to="/contact" className="text-primary font-semibold underline underline-offset-4">{t("about.contactLink")}</Link></li>
            </ul>
          </section>

          <KeyServiceLinks />
        </div>
      </main>
      <ScrollToTop />
      <Footer />
    </div>
  );
}

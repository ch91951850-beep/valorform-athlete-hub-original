import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SEO } from "@/components/SEO";
import { AvailabilityBadges } from "@/components/AvailabilityBadges";
import normalImg1 from "@/assets/normal-training-1.jpg";
import normalImg2 from "@/assets/normal-training-2.jpg";

const NormalPeople = () => {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen bg-background">
      <SEO
        title={t("categoryPages.normalPeople.seoTitle")}
        description={t("categoryPages.normalPeople.seoDescription")}
        path="/normal-people"
        ogType="product"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "Service",
          "name": "Fitness Enthusiasts Program",
          "serviceType": "Personal Training",
          "areaServed": [
            { "@type": "City", "name": "Munich" },
            { "@type": "Country", "name": "Germany" },
          ],
          "provider": { "@type": "LocalBusiness", "name": "Valorform", "url": "https://valorform.com/" },
          "url": "https://valorform.com/normal-people",
          "audience": { "@type": "Audience", "audienceType": "Fitness Enthusiasts" },
        }}
      />
      <Navigation />

      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <h1 className="text-5xl md:text-6xl font-bold text-center mb-4 text-foreground">{t("categoryPages.normalPeople.seoTitle").split("|")[0].trim()}</h1>
          <p className="text-center text-muted-foreground text-lg mb-4">{t("auditPages.fitnessIntro")}</p>
          <AvailabilityBadges inPerson online align="center" className="mb-10" />

          <div className="grid md:grid-cols-2 gap-6 mb-16">
            <img src={normalImg1} alt={t("auditSeo.athleteAlt")} className="w-full h-64 object-cover rounded-lg" loading="lazy" width={1200} height={800} />
            <img src={normalImg2} alt={t("auditSeo.athleteAlt")} className="w-full h-64 object-cover rounded-lg" loading="lazy" width={1200} height={800} />
          </div>

          <Card className="bg-card border-primary border-2 max-w-3xl mx-auto mb-16">
            <CardContent className="p-8 text-center">
              <h2 className="text-3xl font-bold text-primary mb-3">{t("auditPages.request")}</h2>
              <p className="text-muted-foreground mb-6">{t("auditPages.fitnessBody")}</p>
              <Link to="/#contact">
                <Button size="lg" className="shadow-accent-glow">{t("auditPages.quote")}</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-foreground">{t("auditPages.who")}</h2>
              <ul className="space-y-2 text-muted-foreground">{(t("auditPages.fitnessAudience", { returnObjects: true }) as string[]).map((item) => <li key={item}>• {item}</li>)}</ul>
            </CardContent>
          </Card>
        </div>
      </div>

      <ScrollToTop />
      <Footer />
    </div>
  );
};

export default NormalPeople;

import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { useParams } from "react-router-dom";
import { HAAR_RADIUS_GEMEINDEN } from "@/data/locationsData";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";

const RegionalFootball = () => {
  const { t } = useTranslation();
  const { locationSlug } = useParams<{ locationSlug: string }>();
  const loc = HAAR_RADIUS_GEMEINDEN.find(g => g.slug === locationSlug) || HAAR_RADIUS_GEMEINDEN[0];

  return (
    <div className="min-h-screen bg-background">
      <SEO 
        title={`${t("services.footballTraining")} — ${loc.name} | Valorform`}
        description={t("auditPages.eliteIntro")}
        path={`/football-training/${loc.slug}`}
      />
      <Navigation />
      <main id="main-content" className="container mx-auto max-w-4xl px-4 py-24 mt-10">
        <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6">{t("services.footballTraining")} — {loc.name}</h1>
        <p className="text-xl text-muted-foreground mb-12 leading-relaxed">{t("auditPages.eliteBody")}</p>
        <div className="text-center bg-primary/10 p-8 rounded-xl border border-primary/20">
          <h3 className="text-2xl font-bold mb-4">{t("auditPages.request")}</h3>
          <Link to="/services/football-training" className="inline-block bg-primary text-white font-bold px-8 py-3 rounded-lg shadow-md hover:bg-primary/90 transition-colors duration-200">{t("localLanding.servicesCta")}</Link>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default RegionalFootball;

import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";

const NotFound = () => {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Helmet>
        <title>{t("notFound.title")}</title>
        <meta name="robots" content="noindex, follow" />
        <meta name="description" content={t("notFound.text")} />
      </Helmet>
      <Navigation />
      <main id="main-content" className="flex-1 flex items-center justify-center px-4 pt-32 pb-20">
        <div className="text-center max-w-2xl">
          <p className="text-7xl md:text-9xl font-bold text-primary mb-4" aria-hidden="true">404</p>
          <h1 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">{t("notFound.heading")}</h1>
          <p className="text-lg text-muted-foreground mb-10">{t("notFound.text")}</p>
          <nav aria-label={t("notFound.heading")} className="flex flex-wrap gap-3 justify-center">
            <Button asChild size="lg"><Link to="/">{t("notFound.home")}</Link></Button>
            <Button asChild size="lg" variant="outline"><Link to="/areas-of-expertise">{t("notFound.services")}</Link></Button>
            <Button asChild size="lg" variant="outline"><Link to="/view-plans">{t("notFound.plans")}</Link></Button>
            <Button asChild size="lg" variant="outline"><Link to="/tools">{t("notFound.tools")}</Link></Button>
            <Button asChild size="lg" variant="outline"><Link to="/contact">{t("notFound.contact")}</Link></Button>
          </nav>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default NotFound;

import { StaticMap } from "@/components/StaticMap";
import { Youtube, Instagram, Facebook } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import logo from "@/assets/logo-96.webp";

export const Footer = () => {
  const { t } = useTranslation();

  return (
    <footer className="bg-card border-t border-border">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Brand */}
          <div className="flex flex-col items-center md:items-start">
            <div className="flex items-center gap-3 mb-4">
              <img src={logo} alt="Valorform" width={40} height={40} className="h-10 w-10 object-contain mix-blend-screen bg-transparent" loading="lazy" decoding="async" />
              <span className="text-xl font-bold text-foreground">VALORFORM</span>
            </div>
            <p className="text-sm text-muted-foreground mb-2 text-center md:text-left">
              {t('footer.tagline')}
            </p>
            <p className="text-sm text-muted-foreground text-center md:text-left">
              {t('footer.description')}
            </p>
          </div>

          {/* Quick Links */}
          <div className="flex flex-col items-center md:items-start">
            <p className="text-lg font-bold text-foreground mb-4">{t('footer.quickLinks')}</p>
            <nav aria-label={t('footer.quickLinks')} className="flex flex-col gap-2 text-sm">
              <Link to="/" className="text-muted-foreground hover:text-primary transition-colors">{t('footer.home')}</Link>
              <Link to="/areas-of-expertise" className="text-muted-foreground hover:text-primary transition-colors">{t('nav.whatAreWeDoing')}</Link>
              <Link to="/view-plans" className="text-muted-foreground hover:text-primary transition-colors">{t('nav.viewPlans')}</Link>
              <Link to="/book" className="text-muted-foreground hover:text-primary transition-colors">{t('bookPage.navLabel')}</Link>
              <Link to="/about" className="text-muted-foreground hover:text-primary transition-colors">{t('about.breadcrumb')}</Link>
              <Link to="/categories/normal-people" className="text-muted-foreground hover:text-primary transition-colors">{t('footer.fitnessEnthusiastPlans')}</Link>
              <Link to="/categories/elite-athletes" className="text-muted-foreground hover:text-primary transition-colors">{t('footer.eliteAthletePlans')}</Link>
              <Link to="/reviews" className="text-muted-foreground hover:text-primary transition-colors">{t('footer.caseStudy')}</Link>
              <Link to="/blog" className="text-muted-foreground hover:text-primary transition-colors">{t('blog.heading')}</Link>
              <Link to="/tools" className="text-muted-foreground hover:text-primary transition-colors">{t('footer.toolsHeading')}</Link>
              <Link to="/contact" className="text-muted-foreground hover:text-primary transition-colors">{t('contactPage.navLabel')}</Link>
            </nav>
          </div>

          {/* Services (SEO internal-link block) */}
          <div className="flex flex-col items-center md:items-start">
            <p className="text-lg font-bold text-foreground mb-4">{t('footer.services')}</p>
            <nav aria-label={t('footer.services')} className="flex flex-col gap-2 text-sm">
              <Link to="/services/gym-training" className="text-muted-foreground hover:text-primary transition-colors">{t('footer.footerServices.personalTraining')}</Link>
              <Link to="/services/nutrition" className="text-muted-foreground hover:text-primary transition-colors">{t('footer.footerServices.sportsNutrition')}</Link>
              <Link to="/categories/athletic-training" className="text-muted-foreground hover:text-primary transition-colors">{t('footer.footerServices.athleticPerformance')}</Link>
              <Link to="/services/football-training" className="text-muted-foreground hover:text-primary transition-colors">{t('footer.footerServices.footballTraining')}</Link>
              <Link to="/services/vo2-max" className="text-muted-foreground hover:text-primary transition-colors">{t('footer.footerServices.lactateVO2')}</Link>
              <Link to="/services/fat-analysis" className="text-muted-foreground hover:text-primary transition-colors">{t('footer.footerServices.bodyComposition')}</Link>
            </nav>
          </div>

          {/* Follow */}
          <div className="flex flex-col items-center md:items-end">
            <p className="text-lg font-bold text-foreground mb-4">{t('footer.followUs')}</p>
            <div className="flex gap-4">
              <a href="https://www.youtube.com/@Valorform" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary transition-colors" aria-label="YouTube">
                <Youtube className="h-5 w-5" aria-hidden="true" />
              </a>
              <a href="https://www.instagram.com/valorform_performance/" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary transition-colors" aria-label="Instagram">
                <Instagram className="h-5 w-5" aria-hidden="true" />
              </a>
              <a href="https://www.tiktok.com/@valorform_performance" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary transition-colors" aria-label="TikTok">
                <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                </svg>
              </a>
              <a href="https://www.facebook.com/share/19CGkBPSRw/" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary transition-colors" aria-label="Facebook">
                <Facebook className="h-5 w-5" aria-hidden="true" />
              </a>
            </div>
            <p className="text-xs text-muted-foreground mt-4 text-center md:text-right">
              {t('footer.address.line1')}<br />{t('footer.address.line2')}
            </p>
            <div className="mt-4 text-sm text-muted-foreground text-center md:text-right">
              <p className="font-semibold text-foreground mb-1">{t("businessHours.title")}</p>
              <p>{t("businessHours.weekday")}</p>
              <p>{t("businessHours.saturday")}</p>
              <p>{t("businessHours.appointment")}</p>
            </div>
            <StaticMap height={180} className="mt-3" />
            <a
              href="https://www.google.com/maps/search/?api=1&query=Adalbert-Stifter-Str.%2013%2C%2085540%20Haar-Ottendichl"
              target="_blank"
              rel="noopener noreferrer"
              className="block text-xs text-muted-foreground hover:text-primary transition-colors mt-2 text-center md:text-right"
            >
              {t('footer.address.line1')} — Google Maps
            </a>

          </div>
        </div>

        <div className="mt-10 pt-8 border-t border-border">
          <p className="text-lg font-bold text-foreground mb-3 text-center md:text-left">{t('footer.localOffersTitle')}</p>

          <nav aria-label={t('footer.localOffersAria')} className="flex flex-wrap justify-center md:justify-start gap-x-6 gap-y-2 text-sm">
            <Link to="/leistungsdiagnostik-trudering" className="text-muted-foreground hover:text-primary transition-colors">{t('footer.localOffers.trudering')}</Link>
            <Link to="/vo2max-test-riem" className="text-muted-foreground hover:text-primary transition-colors">{t('footer.localOffers.vo2Riem')}</Link>
            <Link to="/personal-trainer-muenchen-ost" className="text-muted-foreground hover:text-primary transition-colors">{t('footer.localOffers.trainerEast')}</Link>
            <Link to="/personal-trainer-munich" className="text-muted-foreground hover:text-primary transition-colors">{t('footer.localOffers.trainerMunich')}</Link>
            <Link to="/services/nutrition" className="text-muted-foreground hover:text-primary transition-colors">{t('footer.localOffers.nutritionMunich')}</Link>
            <Link to="/categories/athletic-training" className="text-muted-foreground hover:text-primary transition-colors">{t('footer.localOffers.athleticMunich')}</Link>
            <Link to="/services/football-training" className="text-muted-foreground hover:text-primary transition-colors">{t('footer.localOffers.footballMunich')}</Link>

          </nav>


        </div>

        <nav aria-label={t('footer.legal')} className="mt-8 pt-6 border-t border-border flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
          <Link to="/privacy" className="text-muted-foreground hover:text-primary transition-colors">{t("auditSeo.privacyTitle")}</Link>
          <Link to="/cookies" className="text-muted-foreground hover:text-primary transition-colors">{t("cookies.title")}</Link>
          <Link to="/imprint" className="text-muted-foreground hover:text-primary transition-colors">{t("imprint.title")}</Link>
          <Link to="/terms" className="text-muted-foreground hover:text-primary transition-colors">{t("terms.title")}</Link>
          <Link to="/sitemap" className="text-muted-foreground hover:text-primary transition-colors">{t('footer.localOffers.htmlSitemap', 'Sitemap')}</Link>
        </nav>

        <div className="mt-8 text-center text-sm">
          <Link to="/review" className="text-muted-foreground hover:text-primary underline underline-offset-4 transition-colors">
            {t('footer.reviewCta')}
          </Link>
        </div>

        <div className="mt-8 pt-8 border-t border-border text-center text-sm text-muted-foreground">
          {t('footer.copyright', { year: new Date().getFullYear() })}
        </div>


      </div>
    </footer>
  );
};

import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Link } from "react-router-dom";
const logo = "/logo.webp";
const heroBg = "/hero-bg.webp";
import { LazyHeroVideo } from "@/components/LazyHeroVideo";

import { Questionnaire } from "@/components/Questionnaire";
import { ContactForm } from "@/components/ContactForm";
import { WelcomePopup } from "@/components/WelcomePopup";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { SEO } from "@/components/SEO";
import { AvailabilityBadges } from "@/components/AvailabilityBadges";
import { GoalSelector } from "@/components/GoalSelector";
import { Testimonials } from "@/components/Testimonials";
import { SeoLongform } from "@/components/SeoLongform";

const Index = () => {
  const [questionnaireOpen, setQuestionnaireOpen] = useState(false);
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Valorform — Personal Training Munich | Performance Coaching"
        description="Science-based personal training & athletic testing in Munich. VO2 max, lactate, body composition, football & strength programs."
        path="/"
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": ["LocalBusiness", "HealthAndBeautyBusiness", "SportsActivityLocation"],
            "name": "Valorform",
            "alternateName": ["Valorform Munich", "Valorform Performance Training"],
            "url": "https://valorform.com/",
            "description": "Science-based personal training, performance coaching and athletic testing in Munich.",
            "image": "https://valorform.com/favicon.png",
            "logo": "https://valorform.com/favicon.png",
            "priceRange": "€35–€1599",
            "areaServed": [
              { "@type": "City", "name": "Munich" },
              { "@type": "AdministrativeArea", "name": "Bavaria" },
              { "@type": "Country", "name": "Germany" }
            ],
            "address": {
              "@type": "PostalAddress",
              "addressLocality": "Munich",
              "addressRegion": "Bavaria",
              "addressCountry": "DE"
            },
            "hasMap": "https://share.google/oCF1On11JGW3eh0e8",
            "sameAs": [
              "https://share.google/oCF1On11JGW3eh0e8"
            ],
            "keywords": "personal training Munich, performance coaching Munich, VO2 max test Munich, lactate test Munich, football training Munich, athletic training, fitness coach Munich, body composition analysis, sports nutrition, science-based training",
            "makesOffer": [
              { "@type": "Offer", "name": "Evaluation", "price": "69", "priceCurrency": "EUR", "url": "https://valorform.com/services/evaluation" },
              { "@type": "Offer", "name": "Lactate Test", "price": "129", "priceCurrency": "EUR", "url": "https://valorform.com/services/lactate-test" },
              { "@type": "Offer", "name": "VO2 Max Test", "price": "149", "priceCurrency": "EUR", "url": "https://valorform.com/services/vo2-max" },
              { "@type": "Offer", "name": "Fat Analysis", "price": "49", "priceCurrency": "EUR", "url": "https://valorform.com/services/fat-analysis" },
              { "@type": "Offer", "name": "Football Training", "price": "65", "priceCurrency": "EUR", "url": "https://valorform.com/services/football-training" },
              { "@type": "Offer", "name": "Nutrition Coaching", "priceCurrency": "EUR", "url": "https://valorform.com/services/nutrition" }
            ]
          },
          {
            "@context": "https://schema.org",
            "@type": "WebSite",
            "name": "Valorform",
            "url": "https://valorform.com/",
            "potentialAction": {
              "@type": "SearchAction",
              "target": "https://valorform.com/?q={search_term_string}",
              "query-input": "required name=search_term_string"
            }
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
              { "@type": "Question", "name": t("faq.q1.question"), "acceptedAnswer": { "@type": "Answer", "text": t("faq.q1.answer") } },
              { "@type": "Question", "name": t("faq.q2.question"), "acceptedAnswer": { "@type": "Answer", "text": t("faq.q2.answer") } },
              { "@type": "Question", "name": t("faq.q3.question"), "acceptedAnswer": { "@type": "Answer", "text": t("faq.q3.answer") } },
              { "@type": "Question", "name": t("faq.q4.question"), "acceptedAnswer": { "@type": "Answer", "text": t("faq.q4.answer") } },
              { "@type": "Question", "name": t("faq.q5.question"), "acceptedAnswer": { "@type": "Answer", "text": t("faq.q5.answer") } },
              { "@type": "Question", "name": t("faq.q6.question"), "acceptedAnswer": { "@type": "Answer", "text": t("faq.q6.answer") } },
              { "@type": "Question", "name": t("faq.q7.question"), "acceptedAnswer": { "@type": "Answer", "text": t("faq.q7.answer") } },
              { "@type": "Question", "name": t("faq.q8.question"), "acceptedAnswer": { "@type": "Answer", "text": t("faq.q8.answer") } }
            ]
          }
        ]}

      />
      <WelcomePopup />
      <Navigation />
      
      
      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden mt-20">
        <LazyHeroVideo />


        <div className="relative z-10 text-center px-4">
          <img 
            src={logo} 
            alt="Valorform Logo" 
            fetchPriority="high"
            decoding="async"
            width={384}
            height={384}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 object-contain opacity-10 pointer-events-none mix-blend-lighten"
          />
          <h1 className="text-6xl md:text-8xl font-bold text-foreground mb-6 animate-in fade-in duration-1000">
            {t('hero.title').split('\n').map((line, i) => (
              <span key={i}>
                {i > 0 ? <br className="hidden md:inline" /> : null}
                {i > 0 ? " " : null}
                {line}
              </span>
            ))}<br />{t('hero.subtitle')}
            <span className="sr-only"> — Science-Backed Personal Training and Performance Coaching in Munich (Personal Trainer München, Leistungsdiagnostik, Laktattest, VO2 max)</span>
          </h1>

          <Button 
            size="lg" 
            className="shadow-accent-glow text-lg px-8 py-6"
            onClick={() => setQuestionnaireOpen(true)}
          >
            {t('hero.cta')}
          </Button>
        </div>
      </section>

      {/* Primary performance goal selector — keyword-rich routes for personal training near me, youth football coaching in Munich, lactate threshold testing for runners */}
      <GoalSelector />

      {/* Who We Are Section */}
      <section id="who-are-we" className="relative py-20 px-4 scroll-mt-20 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <picture>
            <source srcSet="/hero-bg.webp" type="image/webp" />
            <img
              src={heroBg}
              alt="Valorform coaching team working with athletes in Munich"
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover" width={1200} height={800} />
          </picture>
          <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/60 to-background"></div>
        </div>
        <div className="container mx-auto max-w-7xl relative z-10">
          <h2 className="text-5xl md:text-6xl font-bold text-center mb-4 text-foreground">
            {t('whoWeAre.title')}
          </h2>
          <p className="text-center text-lg text-muted-foreground mb-16 max-w-4xl mx-auto">
            {t('whoWeAre.description')}
          </p>
          
          <div className="relative z-10 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 lg:gap-5">
            {/* Professional E-E-A-T Trust Metrics Grid */}
<section className="py-12 border-t border-b border-border/60 bg-muted/20 my-16">
  <div className="container mx-auto max-w-5xl px-4">
    <h3 className="text-sm font-semibold tracking-wider text-muted-foreground uppercase text-center mb-8">
      Wissenschaftliche Qualifikationen & Akkreditierungen
    </h3>
    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
      <div className="p-4 bg-card rounded-xl border border-border shadow-sm">
        <div className="text-primary text-xl font-bold mb-1">M.Sc. / B.Sc.</div>
        <p className="text-xs text-muted-foreground font-medium">Sportwissenschaften / Trainingswissenschaft</p>
      </div>
      <div className="p-4 bg-card rounded-xl border border-border shadow-sm">
        <div className="text-primary text-xl font-bold mb-1">Zertifiziert</div>
        <p className="text-xs text-muted-foreground font-medium">Leistungsdiagnostik & Ausdauerexperte</p>
      </div>
      <div className="p-4 bg-card rounded-xl border border-border shadow-sm">
        <div className="text-primary text-xl font-bold mb-1">A-Lizenz</div>
        <p className="text-xs text-muted-foreground font-medium">Athletiktraining & Performance Coaching</p>
      </div>
      <div className="p-4 bg-card rounded-xl border border-border shadow-sm">
        <div className="text-primary text-xl font-bold mb-1">DGE Standards</div>
        <p className="text-xs text-muted-foreground font-medium">Zertifizierte Sporternährungs-Beratung</p>
      </div>
    </div>
  </div>
</section>

			{/* Our Mission Card */}
            <Card className="group bg-gradient-to-br from-card via-card/80 to-primary/5 border-border/30 hover:border-primary/50 transition-all duration-500 hover:shadow-xl hover:shadow-primary/10 hover:-translate-y-1 overflow-hidden relative">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary/50 via-primary to-primary/50" />
              <CardContent className="p-5 lg:p-4 xl:p-6 text-center relative z-10">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary/30 to-primary/10 flex items-center justify-center mx-auto mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300 rotate-3 group-hover:rotate-0">
                  <span className="text-4xl">🎯</span>
                </div>
                <h3 className="text-base lg:text-lg xl:text-xl font-bold mb-3 text-foreground text-center leading-tight [hyphens:none] [overflow-wrap:normal] [word-break:keep-all] group-hover:text-primary transition-colors">{t('whoWeAre.mission.title')}</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {t('whoWeAre.mission.text')}
                </p>
              </CardContent>
            </Card>

            {/* Expert Team Card */}
            <Card className="group bg-gradient-to-br from-card via-card/80 to-amber-500/5 border-border/30 hover:border-amber-500/50 transition-all duration-500 hover:shadow-xl hover:shadow-amber-500/10 hover:-translate-y-1 overflow-hidden relative">
              <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-500/50 via-amber-500 to-amber-500/50" />
              <CardContent className="p-5 lg:p-4 xl:p-6 text-center relative z-10">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-500/30 to-amber-500/10 flex items-center justify-center mx-auto mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300 -rotate-3 group-hover:rotate-0">
                  <span className="text-4xl">🤝</span>
                </div>
                <h3 className="text-base lg:text-lg xl:text-xl font-bold mb-3 text-foreground text-center leading-tight [hyphens:none] [overflow-wrap:normal] [word-break:keep-all] group-hover:text-amber-500 transition-colors">{t('whoWeAre.team.title')}</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {t('whoWeAre.team.text')}
                </p>
              </CardContent>
            </Card>

            {/* Proven Results Card */}
            <Card className="group bg-gradient-to-br from-card via-card/80 to-emerald-500/5 border-border/30 hover:border-emerald-500/50 transition-all duration-500 hover:shadow-xl hover:shadow-emerald-500/10 hover:-translate-y-1 overflow-hidden relative">
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500/50 via-emerald-500 to-emerald-500/50" />
              <CardContent className="p-5 lg:p-4 xl:p-6 text-center relative z-10">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-500/30 to-emerald-500/10 flex items-center justify-center mx-auto mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300 rotate-3 group-hover:rotate-0">
                  <span className="text-4xl">🥇</span>
                </div>
                <h3 className="text-base lg:text-lg xl:text-xl font-bold mb-3 text-foreground text-center leading-tight [hyphens:none] [overflow-wrap:normal] [word-break:keep-all] group-hover:text-emerald-500 transition-colors">{t('whoWeAre.results.title')}</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {t('whoWeAre.results.text')}
                </p>
              </CardContent>
            </Card>

            {/* Science-Based Card */}
            <Card className="group bg-gradient-to-br from-card via-card/80 to-blue-500/5 border-border/30 hover:border-blue-500/50 transition-all duration-500 hover:shadow-xl hover:shadow-blue-500/10 hover:-translate-y-1 overflow-hidden relative">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500/50 via-blue-500 to-blue-500/50" />
              <CardContent className="p-5 lg:p-4 xl:p-6 text-center relative z-10">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500/30 to-blue-500/10 flex items-center justify-center mx-auto mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300 -rotate-3 group-hover:rotate-0">
                  <span className="text-4xl">🧬</span>
                </div>
                <h3 className="text-base lg:text-lg xl:text-xl font-bold mb-3 text-foreground text-center leading-tight [hyphens:none] [overflow-wrap:normal] [word-break:keep-all] group-hover:text-blue-500 transition-colors">{t('whoWeAre.science.title')}</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {t('whoWeAre.science.text')}
                </p>
              </CardContent>
            </Card>

            {/* Psychology Card */}
            <Card className="group bg-gradient-to-br from-card via-card/80 to-purple-500/5 border-border/30 hover:border-purple-500/50 transition-all duration-500 hover:shadow-xl hover:shadow-purple-500/10 hover:-translate-y-1 overflow-hidden relative">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500/50 via-purple-500 to-purple-500/50" />
              <CardContent className="p-5 lg:p-4 xl:p-6 text-center relative z-10">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-500/30 to-purple-500/10 flex items-center justify-center mx-auto mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300 rotate-3 group-hover:rotate-0">
                  <span className="text-4xl">🧠</span>
                </div>
                <h3 className="text-base lg:text-lg xl:text-xl font-bold mb-3 text-foreground text-center leading-tight [hyphens:none] [overflow-wrap:normal] [word-break:keep-all] group-hover:text-purple-500 transition-colors">{t('whoWeAre.psychology.title')}</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {t('whoWeAre.psychology.text')}
                </p>
              </CardContent>
            </Card>
          </div>
          <div className="mt-16 max-w-4xl mx-auto text-center px-2">
            <h3 className="text-2xl md:text-3xl font-bold text-foreground mb-4 break-words hyphens-auto">{t('whoWeAre.aboutHeading')}</h3>
            <p className="text-muted-foreground leading-relaxed text-sm md:text-lg break-words hyphens-auto text-left md:text-center">
              {t('whoWeAre.aboutBody')}
            </p>
          </div>
        </div>
      </section>

      {/* Choose Your Path Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-5xl md:text-6xl font-bold text-center mb-4 text-foreground">
            {t('choosePath.title')}
          </h2>
          <p className="text-center text-lg text-muted-foreground mb-16">
            {t('choosePath.description')}
          </p>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Fitness Enthusiast */}
            <Card className="bg-card/50 border-border/30 hover:border-border transition-all duration-300">
              <CardContent className="p-8 flex flex-col h-full">
                <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-6">
                  <span className="text-4xl">💪</span>
                </div>
                <h3 className="text-3xl font-bold text-center mb-4 text-foreground">
                  {t('choosePath.fitnessEnthusiast.title')}
                </h3>
                <p className="text-center text-muted-foreground mb-8">
                  {t('choosePath.fitnessEnthusiast.description')}
                </p>
                
                <div className="mb-8 flex-grow">
                  <h4 className="text-sm font-bold text-muted-foreground mb-4">{t('choosePath.whoThisIsFor')}</h4>
                  <ul className="space-y-3 text-sm text-muted-foreground">
                    <li className="flex items-start">
                      <span className="text-primary mr-2">•</span>
                      <span>{t('choosePath.fitnessEnthusiast.point1')}</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-primary mr-2">•</span>
                      <span>{t('choosePath.fitnessEnthusiast.point2')}</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-primary mr-2">•</span>
                      <span>{t('choosePath.fitnessEnthusiast.point3')}</span>
                    </li>
                  </ul>
                </div>

                <Link to="/categories/normal-people#pricing" className="mt-auto">
                  <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
                    {t('choosePath.viewPlans')}
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Elite Athletes */}
            <Card className="bg-card/50 border-primary hover:border-primary transition-all duration-300">
              <CardContent className="p-8 flex flex-col h-full">
                <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-6">
                  <span className="text-4xl">🏆</span>
                </div>
                <h3 className="text-3xl font-bold text-center mb-4 text-foreground">
                  {t('choosePath.eliteAthletes.title')}
                </h3>
                <p className="text-center text-muted-foreground mb-8">
                  {t('choosePath.eliteAthletes.description')}
                </p>
                
                <div className="mb-8 flex-grow">
                  <h4 className="text-sm font-bold text-muted-foreground mb-4">{t('choosePath.whoThisIsFor')}</h4>
                  <ul className="space-y-3 text-sm text-muted-foreground">
                    <li className="flex items-start">
                      <span className="text-primary mr-2">•</span>
                      <span>{t('choosePath.eliteAthletes.point1')}</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-primary mr-2">•</span>
                      <span>{t('choosePath.eliteAthletes.point2')}</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-primary mr-2">•</span>
                      <span>{t('choosePath.eliteAthletes.point3')}</span>
                    </li>
                  </ul>
                </div>

                <Link to="/categories/elite-athletes#pricing" className="mt-auto">
                  <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
                    {t('choosePath.viewPlans')}
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Football Training */}
            <Card className="bg-card/50 border-border/30 hover:border-border transition-all duration-300">
              <CardContent className="p-8 flex flex-col h-full">
                <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-6">
                  <span className="text-4xl">⚽</span>
                </div>
                <h3 className="text-3xl font-bold text-center mb-4 text-foreground">
                  {t('choosePath.footballTraining.title')}
                </h3>
                <div className="flex justify-center mb-3">
                  <AvailabilityBadges inPerson />
                </div>
                <p className="text-center text-muted-foreground mb-8">
                  {t('choosePath.footballTraining.description')}
                </p>
                
                <div className="mb-8 flex-grow">
                  <h4 className="text-sm font-bold text-muted-foreground mb-4">{t('choosePath.whoThisIsFor')}</h4>
                  <ul className="space-y-3 text-sm text-muted-foreground">
                    <li className="flex items-start">
                      <span className="text-primary mr-2">•</span>
                      <span>{t('choosePath.footballTraining.point1')}</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-primary mr-2">•</span>
                      <span>{t('choosePath.footballTraining.point2')}</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-primary mr-2">•</span>
                      <span>{t('choosePath.footballTraining.point3')}</span>
                    </li>
                  </ul>
                </div>

                <Link to="/categories/football-training#pricing" className="mt-auto">
                  <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
                    {t('choosePath.viewPlans')}
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Athletic Training */}
            <Card className="bg-card/50 border-border/30 hover:border-border transition-all duration-300">
              <CardContent className="p-8 flex flex-col h-full">
                <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-6">
                  <span className="text-4xl">🏃</span>
                </div>
                <h3 className="text-3xl font-bold text-center mb-4 text-foreground">Athletic Training</h3>
                <div className="flex justify-center mb-3">
                  <AvailabilityBadges inPerson />
                </div>
                <p className="text-center text-muted-foreground mb-8">
                  Sport-agnostic speed, power, agility and conditioning.
                </p>
                <div className="mb-8 flex-grow">
                  <h4 className="text-sm font-bold text-muted-foreground mb-4">{t('choosePath.whoThisIsFor')}</h4>
                  <ul className="space-y-3 text-sm text-muted-foreground">
                    <li className="flex items-start"><span className="text-primary mr-2">•</span><span>Athletes from any sport wanting structured S&amp;C</span></li>
                    <li className="flex items-start"><span className="text-primary mr-2">•</span><span>People who want to run faster, jump higher, move better</span></li>
                    <li className="flex items-start"><span className="text-primary mr-2">•</span><span>Solo, dual, or trio sessions</span></li>
                  </ul>
                </div>
                <Link to="/categories/athletic-training#pricing" className="mt-auto">
                  <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
                    {t('choosePath.viewPlans')}
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* What We Do Section */}
      <section className="py-20 px-4" style={{ background: 'hsl(0 0% 8%)' }}>
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-5xl md:text-6xl font-bold text-center mb-4 text-foreground">
            {t('whatWeDo.title')}
          </h2>
          <p className="text-center text-lg text-muted-foreground mb-16">
            {t('whatWeDo.description')}
          </p>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {([
              { path: "/categories/athletic-training", icon: "🏃", title: "Athletic Training", description: "Sport-agnostic performance training — speed, power, agility and conditioning. Solo, dual or trio." },
              { path: "/services/evaluation", icon: "📋", titleKey: "whatWeDo.evaluation.title", descKey: "whatWeDo.evaluation.description" },
              { path: "/services/fat-analysis", icon: "⚖️", titleKey: "whatWeDo.fatAnalysis.title", descKey: "whatWeDo.fatAnalysis.description" },
              { path: "/services/football-training", icon: "⚽", titleKey: "whatWeDo.footballTraining.title", descKey: "whatWeDo.footballTraining.description" },
              { path: "/services/full-body-weight", icon: "🩻", titleKey: "whatWeDo.fullBodyWeight.title", descKey: "whatWeDo.fullBodyWeight.description" },
              { path: "/services/gym-training", icon: "🏋️", titleKey: "whatWeDo.gymTraining.title", descKey: "whatWeDo.gymTraining.description" },
              { path: "/services/lactate-test", icon: "🩸", titleKey: "whatWeDo.lactateTest.title", descKey: "whatWeDo.lactateTest.description" },
              { path: "/services/nutrition", icon: "🥚", titleKey: "whatWeDo.nutrition.title", descKey: "whatWeDo.nutrition.description" },
              { path: "/services/performance-diagnostic", icon: "🫀", titleKey: "whatWeDo.performanceDiagnostic.title", descKey: "whatWeDo.performanceDiagnostic.description" },
              { path: "/services/psychology", icon: "🧠", titleKey: "whatWeDo.psychology.title", descKey: "whatWeDo.psychology.description" },
              { path: "/services/vo2-max", icon: "💨", titleKey: "whatWeDo.vo2Max.title", descKey: "whatWeDo.vo2Max.description" },
            ] as Array<{ path: string; icon: string; title?: string; description?: string; titleKey?: string; descKey?: string }>)
              .map((s) => ({ ...s, _name: (s.title ?? t(s.titleKey!)) as string, _desc: (s.description ?? t(s.descKey!)) as string }))
              .sort((a, b) => a._name.localeCompare(b._name))
              .map((s) => (
                <Link key={s.path} to={s.path} onClick={() => window.scrollTo(0, 0)}>
                  <Card className="bg-card/50 border-border/30 hover:border-primary transition-all duration-300 group h-full">
                    <CardContent className="p-6">
                      <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center mb-4">
                        <span className="text-2xl" aria-hidden="true">{s.icon}</span>
                      </div>
                      <h3 className="text-xl font-bold mb-3 text-foreground">{s._name}</h3>
                      <p className="text-sm text-muted-foreground">{s._desc}</p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
          </div>
        </div>
      </section>

      {/* Testimonials — placeholder cards; replace via i18n once final copy lands */}
      <Testimonials />

      {/* FAQs Section */}
      <section className="py-20 px-4 bg-[hsl(0,0%,8%)]">
        <div className="container mx-auto max-w-4xl">
          <div className="text-center mb-4">
            <div className="flex items-center justify-center gap-3 mb-4">
              <span className="text-4xl">🤔</span>
              <h2 className="text-4xl md:text-5xl font-bold text-foreground">{t('faq.title')}</h2>
            </div>
            <p className="text-muted-foreground text-lg">{t('faq.description')}</p>
          </div>
          
          <Accordion type="single" collapsible className="space-y-4 mt-12">
            <AccordionItem value="item-1" className="bg-card border border-border rounded-lg px-6">
              <AccordionTrigger className="text-foreground hover:text-primary text-left">{t('faq.q1.question')}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{t('faq.q1.answer')}</AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-2" className="bg-card border border-border rounded-lg px-6">
              <AccordionTrigger className="text-foreground hover:text-primary text-left">{t('faq.q2.question')}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{t('faq.q2.answer')}</AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-3" className="bg-card border border-border rounded-lg px-6">
              <AccordionTrigger className="text-foreground hover:text-primary text-left">{t('faq.q3.question')}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{t('faq.q3.answer')}</AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-4" className="bg-card border border-border rounded-lg px-6">
              <AccordionTrigger className="text-foreground hover:text-primary text-left">{t('faq.q4.question')}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{t('faq.q4.answer')}</AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-5" className="bg-card border border-border rounded-lg px-6">
              <AccordionTrigger className="text-foreground hover:text-primary text-left">{t('faq.q5.question')}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{t('faq.q5.answer')}</AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-6" className="bg-card border border-border rounded-lg px-6">
              <AccordionTrigger className="text-foreground hover:text-primary text-left">{t('faq.q6.question')}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{t('faq.q6.answer')}</AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-7" className="bg-card border border-border rounded-lg px-6">
              <AccordionTrigger className="text-foreground hover:text-primary text-left">{t('faq.q7.question')}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{t('faq.q7.answer')}</AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-8" className="bg-card border border-border rounded-lg px-6">
              <AccordionTrigger className="text-foreground hover:text-primary text-left">{t('faq.q8.question')}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{t('faq.q8.answer')}</AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-20 px-4 bg-card-gradient">
        <div className="container mx-auto max-w-3xl">
          <div className="flex items-center justify-center gap-3 mb-12">
            <span className="text-4xl">📡</span>
            <h2 className="text-4xl md:text-5xl font-bold text-foreground">{t('contact.title')}</h2>
          </div>
          <Card className="bg-card border-border">
            <CardContent className="p-8">
              <ContactForm showCategorySelection={true} />
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Internal-linking module — pushes homepage ranking power directly into revenue keywords */}
      <section
        aria-label={t("exploreServices.aria")}
        className="py-12 px-4 border-t border-border/50"
        style={{ contentVisibility: "auto", containIntrinsicSize: "400px" } as React.CSSProperties}
      >
        <div className="container mx-auto max-w-5xl text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-6">{t("exploreServices.heading")}</h2>
          <nav aria-label={t("exploreServices.ariaNav")} className="flex flex-wrap justify-center gap-x-6 gap-y-3 text-base">
            <Link to="/services/nutrition" className="text-primary hover:underline underline-offset-4 font-medium">{t("exploreServices.nutrition")}</Link>
            <span className="text-muted-foreground" aria-hidden="true">·</span>
            <Link to="/services/vo2-max" className="text-primary hover:underline underline-offset-4 font-medium">{t("exploreServices.vo2")}</Link>
            <span className="text-muted-foreground" aria-hidden="true">·</span>
            <Link to="/services/gym-training" className="text-primary hover:underline underline-offset-4 font-medium">{t("exploreServices.gym")}</Link>
            <span className="text-muted-foreground" aria-hidden="true">·</span>
            <Link to="/services/lactate-test" className="text-primary hover:underline underline-offset-4 font-medium">{t("exploreServices.lactate")}</Link>
            <span className="text-muted-foreground" aria-hidden="true">·</span>
            <Link to="/services/football-training" className="text-primary hover:underline underline-offset-4 font-medium">{t("exploreServices.football")}</Link>
            <span className="text-muted-foreground" aria-hidden="true">·</span>
            <Link to="/services/evaluation" className="text-primary hover:underline underline-offset-4 font-medium">{t("exploreServices.evaluation")}</Link>
            <span className="text-muted-foreground" aria-hidden="true">·</span>
            <Link to="/services/fat-analysis" className="text-primary hover:underline underline-offset-4 font-medium">{t("exploreServices.fat")}</Link>
            <span className="text-muted-foreground" aria-hidden="true">·</span>
            <Link to="/services/psychology" className="text-primary hover:underline underline-offset-4 font-medium">{t("exploreServices.psychology")}</Link>
          </nav>
          <p className="text-xs text-muted-foreground mt-6">
            {t("exploreServices.localHeader")}{" "}
            <Link to="/leistungsdiagnostik-trudering" className="underline hover:text-primary">{t("footer.localOffers.trudering")}</Link>{" · "}
            <Link to="/vo2max-test-riem" className="underline hover:text-primary">{t("footer.localOffers.vo2Riem")}</Link>{" · "}
            <Link to="/personal-trainer-muenchen-ost" className="underline hover:text-primary">{t("footer.localOffers.trainerEast")}</Link>

          </p>
        </div>
      </section>

      <SeoLongform ns="home" />

      <Questionnaire open={questionnaireOpen} onOpenChange={setQuestionnaireOpen} />
      <ScrollToTop />
      <Footer />
    </div>
  );
};

export default Index;

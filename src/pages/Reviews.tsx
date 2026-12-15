import { useState, useEffect } from "react";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronLeft, ChevronRight, Quote, TrendingUp, Users, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";
import { SEO } from "@/components/SEO";
import { GOOGLE_PROFILE_URL, GOOGLE_REVIEW_URL } from "@/lib/googleProfile";

const Reviews = () => {
  const { t } = useTranslation();
  const [currentIndex, setCurrentIndex] = useState(0);

  const caseStudies = [
    {
      name: t("caseStudy.elenaName"),
      role: t("caseStudy.elenaRole"),
      achievement: t("caseStudy.elenaAchievement"),
      duration: t("caseStudy.elenaDuration"),
      quote: t("caseStudy.elenaQuote"),
      stats: { improvement: t("reviewsAndFaq.reviews.improvements.elena"), metric: t("caseStudy.elenaMetric") },
    },
    {
      name: t("caseStudy.davidName"),
      role: t("caseStudy.davidRole"),
      achievement: t("caseStudy.davidAchievement"),
      duration: t("caseStudy.davidDuration"),
      quote: t("caseStudy.davidQuote"),
      stats: { improvement: t("reviewsAndFaq.reviews.improvements.david"), metric: t("caseStudy.davidMetric") },
    },
    {
      name: t("caseStudy.annaName"),
      role: t("caseStudy.annaRole"),
      achievement: t("caseStudy.annaAchievement"),
      duration: t("caseStudy.annaDuration"),
      quote: t("caseStudy.annaQuote"),
      stats: { improvement: t("reviewsAndFaq.reviews.improvements.anna"), metric: t("caseStudy.annaMetric") },
    },
    {
      name: t("caseStudy.tomName"),
      role: t("caseStudy.tomRole"),
      achievement: t("caseStudy.tomAchievement"),
      duration: t("caseStudy.tomDuration"),
      quote: t("caseStudy.tomQuote"),
      stats: { improvement: t("reviewsAndFaq.reviews.improvements.tom"), metric: t("caseStudy.tomMetric") },
    },
    {
      name: t("caseStudy.sophieName"),
      role: t("caseStudy.sophieRole"),
      achievement: t("caseStudy.sophieAchievement"),
      duration: t("caseStudy.sophieDuration"),
      quote: t("caseStudy.sophieQuote"),
      stats: { improvement: t("reviewsAndFaq.reviews.improvements.sophie"), metric: t("caseStudy.sophieMetric") },
    },
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % caseStudies.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [caseStudies.length]);

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + caseStudies.length) % caseStudies.length);
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % caseStudies.length);
  };

  const currentStudy = caseStudies[currentIndex];

  // Review data only for the five approved stories that are printed in full further down this page; no star ratings.
  const reviewJsonLd = caseStudies.map((study) => ({
    "@context": "https://schema.org",
    "@type": "Review",
    author: { "@type": "Person", name: study.name },
    reviewBody: study.quote,
    itemReviewed: { "@type": "LocalBusiness", name: "Valorform" },
  }));

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title={t("reviewsAndFaq.reviews.seoTitle")}
        description={t("reviewsAndFaq.reviews.seoDescription")}
        path="/reviews"
        jsonLd={reviewJsonLd}
      />
      <Navigation />
      <main id="main-content">
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <h1 className="text-5xl md:text-6xl font-bold text-center mb-4 text-foreground">
            {t("reviews.title")}
          </h1>
          <p className="text-center text-muted-foreground text-lg mb-16">
            {t("reviews.subtitle")}
          </p>

          <div className="relative mb-20">
            <Card className="bg-gradient-to-br from-card via-card to-primary/5 border-primary/20 overflow-hidden">
              <CardContent className="p-8 md:p-12">
                <div className="grid md:grid-cols-2 gap-8 items-center">
                  <div className="space-y-6">
                    <Quote className="h-12 w-12 text-primary/40" aria-hidden="true" />
                    <p className="text-xl md:text-2xl text-foreground leading-relaxed animate-fade-in">
                      "{currentStudy.quote}"
                    </p>
                    <div className="pt-4 border-t border-border/50">
                      <p className="text-2xl font-bold text-foreground">{currentStudy.name}</p>
                      <p className="text-primary font-medium">{currentStudy.role}</p>
                      <p className="text-muted-foreground text-sm mt-1">{t("reviews.programDuration")}: {currentStudy.duration}</p>
                    </div>
                  </div>

                  <div className="flex flex-col items-center justify-center">
                    <div className="bg-primary/10 rounded-2xl p-8 text-center w-full max-w-xs">
                      <div className="text-6xl md:text-7xl font-bold text-primary mb-2">
                        {currentStudy.stats.improvement}
                      </div>
                      <div className="text-lg text-muted-foreground uppercase tracking-wider">
                        {currentStudy.stats.metric}
                      </div>
                      <div className="mt-4 pt-4 border-t border-primary/20">
                        <p className="text-foreground font-semibold">{currentStudy.achievement}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="absolute top-1/2 -translate-y-1/2 left-0 right-0 flex justify-between px-2 md:-mx-6 pointer-events-none">
              <Button
                variant="outline"
                size="icon"
                onClick={goToPrevious}
                aria-label={t("reviewsAndFaq.reviews.previousCaseStudy")}
                className="pointer-events-auto rounded-full bg-background/80 backdrop-blur-sm border-border hover:bg-primary hover:text-primary-foreground transition"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={goToNext}
                aria-label={t("reviewsAndFaq.reviews.nextCaseStudy")}
                className="pointer-events-auto rounded-full bg-background/80 backdrop-blur-sm border-border hover:bg-primary hover:text-primary-foreground transition"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </Button>
            </div>

            <div className="flex justify-center gap-2 mt-6" role="group" aria-label={t("reviewsAndFaq.reviews.pagination")}>
              {caseStudies.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={t("reviewsAndFaq.reviews.goToCaseStudy", { n: idx + 1 })}
                  aria-current={idx === currentIndex ? "true" : undefined}
                  className={`h-2 rounded-full transition-colors duration-300 ${
                    idx === currentIndex
                      ? "w-8 bg-primary"
                      : "w-2 bg-muted-foreground/30 hover:bg-muted-foreground/50"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Every story as readable text, not only the one the carousel currently shows. */}
          <section className="mb-20" aria-labelledby="all-case-studies">
            <h2 id="all-case-studies" className="text-3xl md:text-4xl font-bold text-foreground mb-8 text-center">{t("reviewsAndFaq.reviews.allTitle")}</h2>
            <div className="grid gap-6 md:grid-cols-2">
              {caseStudies.map((study) => (
                <Card key={study.name} className="bg-card border-border">
                  <CardContent className="p-6">
                    <h3 className="text-xl font-bold text-foreground">{study.name}</h3>
                    <p className="text-primary font-medium">{study.role}</p>
                    <p className="text-muted-foreground text-sm mt-1 mb-3">{t("reviews.programDuration")}: {study.duration}</p>
                    <blockquote className="text-foreground leading-relaxed mb-3">"{study.quote}"</blockquote>
                    <p className="text-muted-foreground"><strong className="text-foreground">{study.stats.improvement}</strong> {study.stats.metric} · {study.achievement}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          <section className="mb-20 text-center" aria-labelledby="google-reviews">
            <h2 id="google-reviews" className="text-3xl md:text-4xl font-bold text-foreground mb-3">{t("reviewsAndFaq.reviews.googleTitle")}</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto mb-5">{t("reviewsAndFaq.reviews.googleText")}</p>
            <p className="flex flex-wrap justify-center gap-x-6 gap-y-2">
              <a href={GOOGLE_PROFILE_URL} target="_blank" rel="noopener noreferrer" className="text-primary font-semibold underline underline-offset-4">{t("reviewsAndFaq.reviews.googleRead")}</a>
              <a href={GOOGLE_REVIEW_URL} target="_blank" rel="noopener noreferrer" className="text-primary font-semibold underline underline-offset-4">{t("reviewsAndFaq.reviews.googleWrite")}</a>
            </p>
          </section>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="bg-card border-border group hover:border-primary/50 transition">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <Users className="h-8 w-8 text-primary" />
                </div>
                <p className="text-5xl font-bold text-primary mb-2">500+</p>
                <p className="text-muted-foreground">{t("reviews.athletesTransformed")}</p>
              </CardContent>
            </Card>
            <Card className="bg-card border-border group hover:border-primary/50 transition">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <TrendingUp className="h-8 w-8 text-primary" />
                </div>
                <p className="text-5xl font-bold text-primary mb-2">95%</p>
                <p className="text-muted-foreground">{t("reviews.goalAchievementRate")}</p>
              </CardContent>
            </Card>
            <Card className="bg-card border-border group hover:border-primary/50 transition">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <Target className="h-8 w-8 text-primary" />
                </div>
                <p className="text-5xl font-bold text-primary mb-2">3x</p>
                <p className="text-muted-foreground">{t("reviews.fasterProgress")}</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <ScrollToTop />
      </main>
      <Footer />
    </div>
  );
};

export default Reviews;

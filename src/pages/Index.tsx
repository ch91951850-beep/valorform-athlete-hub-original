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
import logo from "@/assets/logo.png";
import heroBg from "@/assets/hero-bg.jpg";
import { Questionnaire } from "@/components/Questionnaire";
import { ContactForm } from "@/components/ContactForm";
import { WelcomePopup } from "@/components/WelcomePopup";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { SEO } from "@/components/SEO";

const Index = () => {
  const [questionnaireOpen, setQuestionnaireOpen] = useState(false);
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Valorform — Science-Based Performance Training & Coaching"
        description="Personalized sports coaching, lactate & VO2 max testing, body composition analysis, athletic and football training. Built on science, driven by you."
        path="/"
      />
      <WelcomePopup />
      <Navigation />
      
      
      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden mt-20">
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
            {t('hero.title')}<br />{t('hero.subtitle')}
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

      {/* Who We Are Section */}
      <section id="who-are-we" className="relative py-20 px-4 scroll-mt-20 overflow-hidden">
        <div 
          className="absolute inset-0 z-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${heroBg})` }}
        >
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
            <Link to="/services/evaluation" onClick={() => window.scrollTo(0, 0)}>
              <Card className="bg-card/50 border-border/30 hover:border-primary transition-all duration-300 group h-full">
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center mb-4">
                    <span className="text-2xl">📋</span>
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-foreground">{t('whatWeDo.evaluation.title')}</h3>
                  <p className="text-sm text-muted-foreground">{t('whatWeDo.evaluation.description')}</p>
                </CardContent>
              </Card>
            </Link>

            <Link to="/services/fat-analysis" onClick={() => window.scrollTo(0, 0)}>
              <Card className="bg-card/50 border-border/30 hover:border-primary transition-all duration-300 group h-full">
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center mb-4">
                    <span className="text-2xl">⚖️</span>
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-foreground">{t('whatWeDo.fatAnalysis.title')}</h3>
                  <p className="text-sm text-muted-foreground">{t('whatWeDo.fatAnalysis.description')}</p>
                </CardContent>
              </Card>
            </Link>

            <Link to="/services/football-training" onClick={() => window.scrollTo(0, 0)}>
              <Card className="bg-card/50 border-border/30 hover:border-primary transition-all duration-300 group h-full">
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center mb-4">
                    <span className="text-2xl">⚽</span>
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-foreground">{t('whatWeDo.footballTraining.title')}</h3>
                  <p className="text-sm text-muted-foreground">{t('whatWeDo.footballTraining.description')}</p>
                </CardContent>
              </Card>
            </Link>

            <Link to="/services/full-body-weight" onClick={() => window.scrollTo(0, 0)}>
              <Card className="bg-card/50 border-border/30 hover:border-primary transition-all duration-300 group h-full">
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center mb-4">
                    <span className="text-2xl">🩻</span>
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-foreground">{t('whatWeDo.fullBodyWeight.title')}</h3>
                  <p className="text-sm text-muted-foreground">{t('whatWeDo.fullBodyWeight.description')}</p>
                </CardContent>
              </Card>
            </Link>

            <Link to="/services/gym-training" onClick={() => window.scrollTo(0, 0)}>
              <Card className="bg-card/50 border-border/30 hover:border-primary transition-all duration-300 group h-full">
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center mb-4">
                    <span className="text-2xl">🏋️</span>
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-foreground">{t('whatWeDo.gymTraining.title')}</h3>
                  <p className="text-sm text-muted-foreground">{t('whatWeDo.gymTraining.description')}</p>
                </CardContent>
              </Card>
            </Link>

            <Link to="/services/lactate-test" onClick={() => window.scrollTo(0, 0)}>
              <Card className="bg-card/50 border-border/30 hover:border-primary transition-all duration-300 group h-full">
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center mb-4">
                    <span className="text-2xl">🩸</span>
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-foreground">{t('whatWeDo.lactateTest.title')}</h3>
                  <p className="text-sm text-muted-foreground">{t('whatWeDo.lactateTest.description')}</p>
                </CardContent>
              </Card>
            </Link>

            <Link to="/services/nutrition" onClick={() => window.scrollTo(0, 0)}>
              <Card className="bg-card/50 border-border/30 hover:border-primary transition-all duration-300 group h-full">
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center mb-4">
                    <span className="text-2xl">🥚</span>
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-foreground">{t('whatWeDo.nutrition.title')}</h3>
                  <p className="text-sm text-muted-foreground">{t('whatWeDo.nutrition.description')}</p>
                </CardContent>
              </Card>
            </Link>

            <Link to="/services/performance-diagnostic" onClick={() => window.scrollTo(0, 0)}>
              <Card className="bg-card/50 border-border/30 hover:border-primary transition-all duration-300 group h-full">
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center mb-4">
                    <span className="text-2xl">🫀</span>
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-foreground">{t('whatWeDo.performanceDiagnostic.title')}</h3>
                  <p className="text-sm text-muted-foreground">{t('whatWeDo.performanceDiagnostic.description')}</p>
                </CardContent>
              </Card>
            </Link>

            <Link to="/services/psychology" onClick={() => window.scrollTo(0, 0)}>
              <Card className="bg-card/50 border-border/30 hover:border-primary transition-all duration-300 group h-full">
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center mb-4">
                    <span className="text-2xl">🧠</span>
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-foreground">{t('whatWeDo.psychology.title')}</h3>
                  <p className="text-sm text-muted-foreground">{t('whatWeDo.psychology.description')}</p>
                </CardContent>
              </Card>
            </Link>

            <Link to="/services/vo2-max" onClick={() => window.scrollTo(0, 0)}>
              <Card className="bg-card/50 border-border/30 hover:border-primary transition-all duration-300 group h-full">
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center mb-4">
                    <span className="text-2xl">💨</span>
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-foreground">{t('whatWeDo.vo2Max.title')}</h3>
                  <p className="text-sm text-muted-foreground">{t('whatWeDo.vo2Max.description')}</p>
                </CardContent>
              </Card>
            </Link>

            <Link to="/categories/athletic-training" onClick={() => window.scrollTo(0, 0)}>
              <Card className="bg-card/50 border-border/30 hover:border-primary transition-all duration-300 group h-full">
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center mb-4">
                    <span className="text-2xl">🏃</span>
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-foreground">Athletic Training</h3>
                  <p className="text-sm text-muted-foreground">Sport-agnostic performance training — speed, power, agility and conditioning. Solo, dual or trio.</p>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>
      </section>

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

      <Questionnaire open={questionnaireOpen} onOpenChange={setQuestionnaireOpen} />
      <ScrollToTop />
      <Footer />
    </div>
  );
};

export default Index;

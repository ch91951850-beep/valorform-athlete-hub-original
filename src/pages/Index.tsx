import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Link } from "react-router-dom";
import logo from "@/assets/logo.jpg";
import heroBg from "@/assets/hero-bg.jpg";
import { Questionnaire } from "@/components/Questionnaire";
import { ContactForm } from "@/components/ContactForm";
import { WelcomePopup } from "@/components/WelcomePopup";
import { useState } from "react";

const Index = () => {
  const [questionnaireOpen, setQuestionnaireOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <WelcomePopup />
      <Navigation />
      
      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden mt-20">
        <div className="relative z-10 text-center px-4">
          <img 
            src={logo} 
            alt="Valorform Logo" 
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 object-contain opacity-10 pointer-events-none"
          />
          <h1 className="text-6xl md:text-8xl font-bold text-foreground mb-6 animate-in fade-in duration-1000">
            Built on Science.<br />Driven by You
          </h1>
          <Button 
            size="lg" 
            className="shadow-accent-glow text-lg px-8 py-6"
            onClick={() => setQuestionnaireOpen(true)}
          >
            Get Started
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
            Who We Are
          </h2>
          <p className="text-center text-lg text-muted-foreground mb-16 max-w-4xl mx-auto">
            Valorform is a performance-driven training company dedicated to helping individuals and athletes reach their full potential through science-backed methods and personalized programs.
          </p>
          
          <div className="relative z-10 grid md:grid-cols-2 lg:grid-cols-5 gap-6">
            {/* Our Mission Card */}
            <Card className="group bg-gradient-to-br from-card via-card/80 to-primary/5 border-border/30 hover:border-primary/50 transition-all duration-500 hover:shadow-xl hover:shadow-primary/10 hover:-translate-y-1 overflow-hidden relative">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary/50 via-primary to-primary/50" />
              <CardContent className="p-8 text-center relative z-10">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary/30 to-primary/10 flex items-center justify-center mx-auto mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300 rotate-3 group-hover:rotate-0">
                  <span className="text-4xl">🎯</span>
                </div>
                <h3 className="text-2xl font-bold mb-4 text-foreground group-hover:text-primary transition-colors">Our Mission</h3>
                <p className="text-muted-foreground leading-relaxed">
                  To empower every individual with the tools and knowledge to transform their physical performance. We exist to cut through noise and deliver results that actually last.
                </p>
              </CardContent>
            </Card>

            {/* Expert Team Card */}
            <Card className="group bg-gradient-to-br from-card via-card/80 to-amber-500/5 border-border/30 hover:border-amber-500/50 transition-all duration-500 hover:shadow-xl hover:shadow-amber-500/10 hover:-translate-y-1 overflow-hidden relative">
              <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-500/50 via-amber-500 to-amber-500/50" />
              <CardContent className="p-8 text-center relative z-10">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-500/30 to-amber-500/10 flex items-center justify-center mx-auto mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300 -rotate-3 group-hover:rotate-0">
                  <span className="text-4xl">🤝</span>
                </div>
                <h3 className="text-2xl font-bold mb-4 text-foreground group-hover:text-amber-500 transition-colors">Expert Team</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Our coaches bring years of experience in sports science, nutrition, and elite athletic training. Experience-driven coaching with zero ego and zero shortcuts.
                </p>
              </CardContent>
            </Card>

            {/* Proven Results Card */}
            <Card className="group bg-gradient-to-br from-card via-card/80 to-emerald-500/5 border-border/30 hover:border-emerald-500/50 transition-all duration-500 hover:shadow-xl hover:shadow-emerald-500/10 hover:-translate-y-1 overflow-hidden relative">
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500/50 via-emerald-500 to-emerald-500/50" />
              <CardContent className="p-8 text-center relative z-10">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-500/30 to-emerald-500/10 flex items-center justify-center mx-auto mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300 rotate-3 group-hover:rotate-0">
                  <span className="text-4xl">🥇</span>
                </div>
                <h3 className="text-2xl font-bold mb-4 text-foreground group-hover:text-emerald-500 transition-colors">Proven Results</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Hundreds of clients have achieved their fitness goals through our structured programs. Sustainable systems create repeatable results.
                </p>
              </CardContent>
            </Card>

            {/* Science-Based Card */}
            <Card className="group bg-gradient-to-br from-card via-card/80 to-blue-500/5 border-border/30 hover:border-blue-500/50 transition-all duration-500 hover:shadow-xl hover:shadow-blue-500/10 hover:-translate-y-1 overflow-hidden relative">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500/50 via-blue-500 to-blue-500/50" />
              <CardContent className="p-8 text-center relative z-10">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500/30 to-blue-500/10 flex items-center justify-center mx-auto mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300 -rotate-3 group-hover:rotate-0">
                  <span className="text-4xl">🧬</span>
                </div>
                <h3 className="text-2xl font-bold mb-4 text-foreground group-hover:text-blue-500 transition-colors">Science-Based</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Every program is built on the latest research in sports science and performance optimization. Decisions based on data, not opinions.
                </p>
              </CardContent>
            </Card>

            {/* Psychology Card */}
            <Card className="group bg-gradient-to-br from-card via-card/80 to-purple-500/5 border-border/30 hover:border-purple-500/50 transition-all duration-500 hover:shadow-xl hover:shadow-purple-500/10 hover:-translate-y-1 overflow-hidden relative">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500/50 via-purple-500 to-purple-500/50" />
              <CardContent className="p-8 text-center relative z-10">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-500/30 to-purple-500/10 flex items-center justify-center mx-auto mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300 rotate-3 group-hover:rotate-0">
                  <span className="text-4xl">🧠</span>
                </div>
                <h3 className="text-2xl font-bold mb-4 text-foreground group-hover:text-purple-500 transition-colors">Psychology</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Mental performance coaching to build confidence, focus, and a winning mindset. We build habits that survive real life and make you disciplined.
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
            Choose Your Path
          </h2>
          <p className="text-center text-lg text-muted-foreground mb-16">
            Select the program that matches your commitment level
          </p>
          
          <div className="grid md:grid-cols-3 gap-8">
            {/* Fitness Enthusiast */}
            <Card className="bg-card/50 border-border/30 hover:border-border transition-all duration-300">
              <CardContent className="p-8 flex flex-col h-full">
                <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-6">
                  <span className="text-4xl">💪</span>
                </div>
                <h3 className="text-3xl font-bold text-center mb-4 text-foreground">
                  Fitness Enthusiast
                </h3>
                <p className="text-center text-muted-foreground mb-8">
                  For those ready to improve their health and fitness with flexible, science-backed programs
                </p>
                
                <div className="mb-8 flex-grow">
                  <h4 className="text-sm font-bold text-muted-foreground mb-4">WHO THIS IS FOR:</h4>
                  <ul className="space-y-3 text-sm text-muted-foreground">
                    <li className="flex items-start">
                      <span className="text-primary mr-2">•</span>
                      <span>People seeking lifestyle improvements and sustainable habits</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-primary mr-2">•</span>
                      <span>Those balancing fitness with work and personal commitments</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-primary mr-2">•</span>
                      <span>Individuals wanting expert guidance without elite-level intensity</span>
                    </li>
                  </ul>
                </div>

                <Link to="/categories/normal-people#pricing" className="mt-auto">
                  <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
                    View Plans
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
                  Elite Athletes
                </h3>
                <p className="text-center text-muted-foreground mb-8">
                  For dedicated competitors pursuing peak performance and measurable results
                </p>
                
                <div className="mb-8 flex-grow">
                  <h4 className="text-sm font-bold text-muted-foreground mb-4">WHO THIS IS FOR:</h4>
                  <ul className="space-y-3 text-sm text-muted-foreground">
                    <li className="flex items-start">
                      <span className="text-primary mr-2">•</span>
                      <span>Competitive athletes at amateur or professional levels</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-primary mr-2">•</span>
                      <span>Individuals committed to rigorous training and detailed tracking</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-primary mr-2">•</span>
                      <span>Those seeking comprehensive performance optimization across all areas</span>
                    </li>
                  </ul>
                </div>

                <Link to="/categories/elite-athletes#pricing" className="mt-auto">
                  <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
                    View Plans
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
                  Football Training
                </h3>
                <p className="text-center text-muted-foreground mb-8">
                  For football players looking to elevate their game with specialized training
                </p>
                
                <div className="mb-8 flex-grow">
                  <h4 className="text-sm font-bold text-muted-foreground mb-4">WHO THIS IS FOR:</h4>
                  <ul className="space-y-3 text-sm text-muted-foreground">
                    <li className="flex items-start">
                      <span className="text-primary mr-2">•</span>
                      <span>Football players at any skill level wanting to improve</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-primary mr-2">•</span>
                      <span>Those focused on speed, agility, and tactical awareness</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-primary mr-2">•</span>
                      <span>Players seeking game intelligence and technical skills development</span>
                    </li>
                  </ul>
                </div>

                <Link to="/categories/football-training#pricing" className="mt-auto">
                  <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
                    View Plans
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
            What We Do
          </h2>
          <p className="text-center text-lg text-muted-foreground mb-16">
            Comprehensive training solutions combining cutting-edge sports science with personalized coaching
          </p>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Fat Analysis */}
            <Link to="/services/fat-analysis" onClick={() => window.scrollTo(0, 0)}>
              <Card className="bg-card/50 border-border/30 hover:border-primary transition-all duration-300 group h-full">
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center mb-4">
                    <span className="text-2xl">⚖️</span>
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-foreground">
                    Fat Analysis
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Body composition testing to track and optimize your physique
                  </p>
                </CardContent>
              </Card>
            </Link>

            {/* Football Training */}
            <Link to="/services/football-training" onClick={() => window.scrollTo(0, 0)}>
              <Card className="bg-card/50 border-border/30 hover:border-primary transition-all duration-300 group h-full">
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center mb-4">
                    <span className="text-2xl">⚽</span>
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-foreground">
                    Football Training
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Sport-specific drills, tactics, and technical skill development
                  </p>
                </CardContent>
              </Card>
            </Link>

            {/* Full Body Weight */}
            <Link to="/services/full-body-weight" onClick={() => window.scrollTo(0, 0)}>
              <Card className="bg-card/50 border-border/30 hover:border-primary transition-all duration-300 group h-full">
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center mb-4">
                    <span className="text-2xl">🩻</span>
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-foreground">
                    Full Body Weight
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Tracks body mass for training adjustments
                  </p>
                </CardContent>
              </Card>
            </Link>

            {/* Gym Training */}
            <Link to="/services/gym-training" onClick={() => window.scrollTo(0, 0)}>
              <Card className="bg-card/50 border-border/30 hover:border-primary transition-all duration-300 group h-full">
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center mb-4">
                    <span className="text-2xl">🏋️</span>
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-foreground">
                    Gym Training
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Strength and conditioning programs tailored to your goals and sport
                  </p>
                </CardContent>
              </Card>
            </Link>

            {/* Lactate Test */}
            <Link to="/services/lactate-test" onClick={() => window.scrollTo(0, 0)}>
              <Card className="bg-card/50 border-border/30 hover:border-primary transition-all duration-300 group h-full">
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center mb-4">
                    <span className="text-2xl">🩸</span>
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-foreground">
                    Lactate Test
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Measure your anaerobic threshold to optimize training intensity
                  </p>
                </CardContent>
              </Card>
            </Link>

            {/* Nutrition */}
            <Link to="/services/nutrition" onClick={() => window.scrollTo(0, 0)}>
              <Card className="bg-card/50 border-border/30 hover:border-primary transition-all duration-300 group h-full">
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center mb-4">
                    <span className="text-2xl">🥚</span>
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-foreground">
                    Nutrition
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Personalized meal plans optimized for performance and recovery
                  </p>
                </CardContent>
              </Card>
            </Link>

            {/* Performance Diagnostic */}
            <Link to="/services/performance-diagnostic" onClick={() => window.scrollTo(0, 0)}>
              <Card className="bg-card/50 border-border/30 hover:border-primary transition-all duration-300 group h-full">
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center mb-4">
                    <span className="text-2xl">🫀</span>
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-foreground">
                    Performance Diagnostic
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Comprehensive assessment of your physical capabilities and performance metrics
                  </p>
                </CardContent>
              </Card>
            </Link>

            {/* Psychology */}
            <Link to="/services/psychology" onClick={() => window.scrollTo(0, 0)}>
              <Card className="bg-card/50 border-border/30 hover:border-primary transition-all duration-300 group h-full">
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center mb-4">
                    <span className="text-2xl">🧠</span>
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-foreground">
                    Psychology
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Mental training for focus, confidence, and competitive mindset
                  </p>
                </CardContent>
              </Card>
            </Link>

            {/* VO2 Max */}
            <Link to="/services/vo2-max" onClick={() => window.scrollTo(0, 0)}>
              <Card className="bg-card/50 border-border/30 hover:border-primary transition-all duration-300 group h-full">
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center mb-4">
                    <span className="text-2xl">💨</span>
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-foreground">
                    VO2 Max
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Maximum oxygen utilization testing
                  </p>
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
              <h2 className="text-4xl md:text-5xl font-bold text-foreground">
                FAQs
              </h2>
            </div>
            <p className="text-muted-foreground text-lg">
              Everything you need to know about our programs
            </p>
          </div>
          
          <Accordion type="single" collapsible className="space-y-4 mt-12">
            <AccordionItem value="item-1" className="bg-card border border-border rounded-lg px-6">
              <AccordionTrigger className="text-foreground hover:text-primary text-left">
                What makes Valorform different from other training programs?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                We combine evidence-based sports science with personalized coaching. Every program is data-driven and tailored to your specific goals, whether you're an elite athlete or fitness enthusiast. Our multi-disciplinary approach covers training, nutrition, and psychology.
              </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="item-2" className="bg-card border border-border rounded-lg px-6">
              <AccordionTrigger className="text-foreground hover:text-primary text-left">
                How do I know which program is right for me?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                Start with our 'Get Started' questionnaire which will assess your goals, current fitness level, and commitment. Fitness Enthusiasts typically train 3-5 times per week with flexible scheduling, while Elite Athletes follow structured 5-7 day programs with detailed tracking.
              </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="item-3" className="bg-card border border-border rounded-lg px-6">
              <AccordionTrigger className="text-foreground hover:text-primary text-left">
                What's included in the 3-pack programs?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                The 3-pack combines Training/Gym sessions, Nutrition planning, and Psychology coaching. This comprehensive approach addresses all aspects of performance - physical training, fueling your body correctly, and developing the right mindset for success.
              </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="item-4" className="bg-card border border-border rounded-lg px-6">
              <AccordionTrigger className="text-foreground hover:text-primary text-left">
                Can I switch between programs?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                Yes! You can upgrade or adjust your program at any time. If you start as a Fitness Enthusiast and want to increase intensity, transitioning to Elite Athlete programs is seamless. Contact us to discuss your progression.
              </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="item-5" className="bg-card border border-border rounded-lg px-6">
              <AccordionTrigger className="text-foreground hover:text-primary text-left">
                Do you offer team training?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                Absolutely. We provide specialized team training for football/soccer clubs and sports teams. Programs include tactical training, conditioning, and team psychology sessions. Contact us for custom team packages.
              </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="item-6" className="bg-card border border-border rounded-lg px-6">
              <AccordionTrigger className="text-foreground hover:text-primary text-left">
                How often will I meet with my coach?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                This depends on your package. 1-pack programs typically include weekly check-ins, 2-packs include bi-weekly sessions, and 3-packs offer the most comprehensive support with multiple touchpoints per week across different disciplines.
              </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="item-7" className="bg-card border border-border rounded-lg px-6">
              <AccordionTrigger className="text-foreground hover:text-primary text-left">
                What testing services do you provide?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                We offer comprehensive testing including: Fat Analysis (£30), Full Body Weight tracking (£20), Lactate Testing (£50), and VO2 Max Testing (£60). These assessments provide data to optimize your training and track progress.
              </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="item-8" className="bg-card border border-border rounded-lg px-6">
              <AccordionTrigger className="text-foreground hover:text-primary text-left">
                Are sessions available online or in-person?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                We offer both! Many clients prefer hybrid models - in-person training sessions combined with online nutrition and psychology consultations. You'll discuss your preferences during the initial assessment.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>

      {/* Contact Section - Unified Form */}
      <section className="py-20 px-4 bg-card-gradient">
        <div className="container mx-auto max-w-3xl">
          <div className="flex items-center justify-center gap-3 mb-12">
            <span className="text-4xl">📡</span>
            <h2 className="text-4xl md:text-5xl font-bold text-foreground">
              Contact Us
            </h2>
          </div>
          <Card className="bg-card border-border">
            <CardContent className="p-8">
              <ContactForm showCategorySelection={true} />
            </CardContent>
          </Card>
        </div>
      </section>

      {/* AI Chat Button */}
      <Questionnaire open={questionnaireOpen} onOpenChange={setQuestionnaireOpen} />
      <ScrollToTop />
      <Footer />
    </div>
  );
};

export default Index;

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
import { Dumbbell, Trophy } from "lucide-react";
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
        <div 
          className="absolute inset-0 z-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${heroBg})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/60 to-background"></div>
        </div>
        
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

      {/* Who Are We Section */}
      <section id="who-are-we" className="py-20 px-4 bg-card-gradient scroll-mt-20">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-12 text-foreground">
            Who Are We
          </h2>
          
          <Card className="bg-card border-border mb-8">
            <CardContent className="p-8">
              <p className="text-xl text-center text-foreground leading-relaxed mb-8 font-semibold">
                We merge football performance, sports science, psychology, and precision nutrition into one integrated coaching system that upgrades every athlete's body, mind, and game intelligence at the same time.
              </p>
              
              <div className="prose prose-lg max-w-none text-muted-foreground space-y-6">
                <p className="text-lg leading-relaxed">
                  We are a performance coaching company built to develop athletes on every level — physically, mentally, and technically.
                </p>
                
                <p className="text-lg font-semibold text-foreground">Our system blends:</p>
                <ul className="space-y-2 text-lg">
                  <li><strong className="text-primary">Sport-specific skill training</strong></li>
                  <li><strong className="text-primary">Elite strength, speed, and movement development</strong></li>
                  <li><strong className="text-primary">Evidence-based nutrition coaching</strong></li>
                  <li><strong className="text-primary">Performance psychology and mindset training</strong></li>
                </ul>
                
                <p className="text-lg leading-relaxed">
                  We work across sports, but we specialize in transforming footballers into complete athletes.
                </p>
                
                <p className="text-lg leading-relaxed">
                  Everything we do is grounded in science, data, and real coaching experience.
                </p>
                
                <p className="text-xl font-bold text-center text-foreground my-8">
                  We don't just train the body — we build high-performance individuals.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border mb-8">
            <CardContent className="p-8">
              <h3 className="text-3xl font-bold text-primary mb-6">Brand Story</h3>
              
              <div className="prose prose-lg max-w-none text-muted-foreground space-y-6">
                <p className="text-lg leading-relaxed">
                  This brand started with a problem seen across all sports:
                </p>
                
                <p className="text-lg leading-relaxed font-semibold text-foreground">
                  Most athletes train hard — but in separate pieces.
                </p>
                
                <div className="space-y-2 text-lg">
                  <p>One coach handles skills.</p>
                  <p>Another handles strength.</p>
                  <p>Someone else talks about nutrition.</p>
                  <p>Mindset training gets ignored completely.</p>
                </div>
                
                <div className="space-y-2 text-lg font-semibold text-foreground">
                  <p>Nothing is connected.</p>
                  <p>Nothing is individualized.</p>
                  <p>Nothing is built for long-term performance.</p>
                </div>
                
                <p className="text-xl font-bold text-primary my-6">
                  So we created a system that fixes this.
                </p>
                
                <p className="text-lg leading-relaxed">
                  A system that unifies:
                </p>
                
                <ul className="space-y-2 text-lg">
                  <li><strong className="text-primary">technical skill development</strong></li>
                  <li><strong className="text-primary">strength & speed training</strong></li>
                  <li><strong className="text-primary">precision nutrition</strong></li>
                  <li><strong className="text-primary">mental performance coaching</strong></li>
                </ul>
                
                <div className="text-center my-8 space-y-2">
                  <p className="text-xl font-bold text-foreground">One method.</p>
                  <p className="text-xl font-bold text-foreground">One philosophy.</p>
                  <p className="text-xl font-bold text-foreground">One performance standard.</p>
                </div>
                
                <p className="text-lg leading-relaxed">
                  We train athletes as whole systems — not separate parts.
                </p>
                
                <p className="text-lg leading-relaxed">
                  We focus on football because it's where we perform at the highest level, but the principles apply to any sport and any ambitious athlete.
                </p>
                
                <p className="text-xl font-bold text-center text-primary my-8">
                  This is performance engineered with purpose.
                </p>
                
                <div className="text-center space-y-2 text-lg">
                  <p>Not random training.</p>
                  <p>Not outdated methods.</p>
                  <p className="font-semibold text-foreground">Just a clear path to becoming elite.</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border mb-8">
            <CardContent className="p-8">
              <h3 className="text-3xl font-bold text-primary mb-6">Brand Positioning Statement</h3>
              
              <p className="text-lg text-muted-foreground leading-relaxed mb-6">
                We position ourselves as a high-performance development system for athletes who want complete physical, mental, and technical growth.
              </p>
              
              <p className="text-lg font-semibold text-foreground mb-4">Our brand stands for:</p>
              <ul className="space-y-2 text-lg text-muted-foreground">
                <li><strong className="text-primary">scientific precision</strong></li>
                <li><strong className="text-primary">athlete-centered coaching</strong></li>
                <li><strong className="text-primary">sport-specific intelligence</strong></li>
                <li><strong className="text-primary">holistic development</strong></li>
                <li><strong className="text-primary">measurable improvement</strong></li>
              </ul>
              
              <p className="text-lg text-muted-foreground leading-relaxed mt-6">
                We specialize in football performance, but our methodology elevates athletes across all sports.
              </p>
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-card border-border">
              <CardContent className="p-6">
                <h4 className="text-xl font-bold text-primary mb-3">Football Training</h4>
                <p className="text-muted-foreground">
                  Sport-specific movement, technique, game intelligence, movement quality.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardContent className="p-6">
                <h4 className="text-xl font-bold text-primary mb-3">Gym Training</h4>
                <p className="text-muted-foreground">
                  Strength, power, speed, agility, injury-prevention.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardContent className="p-6">
                <h4 className="text-xl font-bold text-primary mb-3">Nutrition</h4>
                <p className="text-muted-foreground">
                  Fueling, recovery, body composition, performance habits.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardContent className="p-6">
                <h4 className="text-xl font-bold text-primary mb-3">Psychology</h4>
                <p className="text-muted-foreground">
                  Confidence, discipline, focus, high-pressure mindset, habits.
                </p>
              </CardContent>
            </Card>
          </div>

          <p className="text-center text-xl font-bold text-foreground mt-12">
            Together they create a <span className="text-primary">complete athlete</span>, not a one-dimensional player.
          </p>
        </div>
      </section>

      {/* Category Selection Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-12 text-foreground">
            Choose Your Path
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <Link to="/categories/normal-people">
              <Card className="bg-card border-border hover:border-primary transition-all duration-300 group cursor-pointer h-full">
                <CardContent className="p-8 text-center">
                  <Dumbbell className="h-16 w-16 mx-auto mb-4 text-primary group-hover:scale-110 transition-transform" />
                  <h3 className="text-2xl font-bold mb-3 text-foreground group-hover:text-primary transition-colors">
                    Fitness Enthusiast
                  </h3>
                  <p className="text-muted-foreground">
                    Balanced programs for sustainable health and fitness improvements
                  </p>
                </CardContent>
              </Card>
            </Link>

            <Link to="/categories/elite-athletes">
              <Card className="bg-card border-border hover:border-primary transition-all duration-300 group cursor-pointer h-full">
                <CardContent className="p-8 text-center">
                  <Trophy className="h-16 w-16 mx-auto mb-4 text-primary group-hover:scale-110 transition-transform" />
                  <h3 className="text-2xl font-bold mb-3 text-foreground group-hover:text-primary transition-colors">
                    Elite Athlete
                  </h3>
                  <p className="text-muted-foreground">
                    Maximum performance optimization for committed athletes
                  </p>
                </CardContent>
              </Card>
            </Link>

            <Link to="/categories/football-training">
              <Card className="bg-card border-border hover:border-primary transition-all duration-300 group cursor-pointer h-full">
                <CardContent className="p-8 text-center">
                  <svg 
                    className="h-16 w-16 mx-auto mb-4 text-primary group-hover:scale-110 transition-transform"
                    viewBox="0 0 100 100"
                    fill="currentColor"
                  >
                    <circle cx="50" cy="50" r="45" fill="currentColor"/>
                    <path d="M 50,5 L 50,95 M 5,50 L 95,50" stroke="hsl(0 0% 10%)" strokeWidth="3" fill="none"/>
                    <path d="M 17,17 Q 30,30 50,30 Q 70,30 83,17" stroke="hsl(0 0% 10%)" strokeWidth="3" fill="none"/>
                    <path d="M 83,17 Q 70,30 70,50 Q 70,70 83,83" stroke="hsl(0 0% 10%)" strokeWidth="3" fill="none"/>
                    <path d="M 83,83 Q 70,70 50,70 Q 30,70 17,83" stroke="hsl(0 0% 10%)" strokeWidth="3" fill="none"/>
                    <path d="M 17,83 Q 30,70 30,50 Q 30,30 17,17" stroke="hsl(0 0% 10%)" strokeWidth="3" fill="none"/>
                  </svg>
                  <h3 className="text-2xl font-bold mb-3 text-foreground group-hover:text-primary transition-colors">
                    Football Training
                  </h3>
                  <p className="text-muted-foreground">
                    Sport-specific training for football excellence
                  </p>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>
      </section>

      {/* What We Do Section */}
      <section className="py-20 px-4 bg-card-gradient">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-12 text-foreground">
            What are we doing?
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { title: "Fat Analysis", path: "/services/fat-analysis", desc: "Body fat % measurement to optimize speed/endurance" },
              { title: "Football Training", path: "/services/football-training", desc: "Sport-specific sessions" },
              { title: "Full Body Weight", path: "/services/full-body-weight", desc: "Tracks body mass for training adjustments" },
              { title: "Gym Training", path: "/services/gym-training", desc: "Strength and hypertrophy" },
              { title: "Lactate Test", path: "/services/lactate-test", desc: "Measures anaerobic threshold" },
              { title: "Nutrition", path: "/services/nutrition", desc: "Personalized meal adjustments" },
              { title: "Performance Diagnostics", path: "/services/performance-diagnostic", desc: "Scientific testing" },
              { title: "Private Training", path: "/services/private-training", desc: "1-on-1 individual coaching" },
              { title: "Psychology", path: "/services/psychology", desc: "Mental performance support" },
              { title: "Team Training", path: "/services/team-training", desc: "Group sessions" },
              { title: "VO2 Max", path: "/services/vo2-max", desc: "Maximum oxygen utilization testing" },
            ].map((service) => (
              <Link key={service.title} to={service.path}>
                <Card className="bg-card border-border hover:border-primary transition-all duration-300 group h-full">
                  <CardContent className="p-6">
                    <h3 className="text-xl font-bold mb-2 text-foreground group-hover:text-primary transition-colors">
                      {service.title}
                    </h3>
                    <p className="text-muted-foreground">{service.desc}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-12 text-foreground">
            Frequently Asked Questions
          </h2>
          <Accordion type="single" collapsible className="space-y-4">
            <AccordionItem value="item-1" className="bg-card border border-border rounded-lg px-6">
              <AccordionTrigger className="text-foreground hover:text-primary">
                What makes Valorform different?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                We combine cutting-edge sports science with personalized coaching to deliver results that matter. Our data-driven approach ensures every training decision is backed by evidence.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-2" className="bg-card border border-border rounded-lg px-6">
              <AccordionTrigger className="text-foreground hover:text-primary">
                Who are your programs suitable for?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                We cater to both elite athletes seeking performance optimization and everyday individuals wanting to improve their fitness and health. Our tiered programs ensure everyone gets the right level of support.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-3" className="bg-card border border-border rounded-lg px-6">
              <AccordionTrigger className="text-foreground hover:text-primary">
                What happens if I miss a training session?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                Unused training sessions within a week do not carry over. For example, if you're scheduled for 4 sessions per month and miss one week due to illness, you'll only complete 3 sessions that month. We recommend planning your schedule carefully to maximize your investment.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-4" className="bg-card border border-border rounded-lg px-6">
              <AccordionTrigger className="text-foreground hover:text-primary">
                Can I train multiple times per week?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                Yes! If you want to train multiple times per week across different focus areas (e.g., Training + Nutrition + Psychology), each plan needs to be purchased separately. This allows us to provide comprehensive support for all aspects of your development.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-5" className="bg-card border border-border rounded-lg px-6">
              <AccordionTrigger className="text-foreground hover:text-primary">
                What languages do you offer consultations in?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                All our services are available in both English and German, ensuring clear communication and understanding throughout your journey with us.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-6" className="bg-card border border-border rounded-lg px-6">
              <AccordionTrigger className="text-foreground hover:text-primary">
                How do I get started?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                Simply fill out the contact form below or view our plans to select the package that best suits your goals. We'll take care of the rest.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>

      {/* Contact Section - Unified Form */}
      <section className="py-20 px-4 bg-card-gradient">
        <div className="container mx-auto max-w-3xl">
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-12 text-foreground">
            Contact Us
          </h2>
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

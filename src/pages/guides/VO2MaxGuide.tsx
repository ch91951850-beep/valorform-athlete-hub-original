import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { SEO } from "@/components/SEO";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    q: "What is VO2 max?",
    a: "VO2 max is the maximum volume of oxygen (in millilitres per kilogram of body weight per minute) your body can use during intense exercise. It is the single most established laboratory marker of aerobic fitness and cardiorespiratory endurance.",
  },
  {
    q: "What is a good VO2 max score?",
    a: "For untrained adults, typical VO2 max levels range from 30–40 ml/kg/min for men and 25–35 for women. Trained recreational athletes commonly reach 45–55, while elite endurance athletes such as cyclists, rowers, and cross-country skiers reach 70–85+ ml/kg/min.",
  },
  {
    q: "How is VO2 max measured?",
    a: "The gold-standard method is a graded exercise test on a treadmill or bike with a metabolic cart that samples inspired and expired gas breath by breath. Field alternatives such as the Cooper 12-minute run test estimate VO2 max from covered distance.",
  },
  {
    q: "How do you calculate VO2 max from the Cooper test?",
    a: "The Cooper test formula is: VO2 max (ml/kg/min) = (distance in metres − 504.9) / 44.73. Run as far as possible in exactly 12 minutes on a flat track, plug the metres covered into the formula, and you get an estimated VO2 max.",
  },
  {
    q: "Can you improve your VO2 max?",
    a: "Yes. A structured mix of long low-intensity sessions (zone 2) and short high-intensity intervals (3–5 minute efforts at 90–95% HRmax) reliably raises VO2 max by 10–20% in 8–12 weeks in previously untrained or moderately trained individuals.",
  },
];

const cooperTable = [
  { group: "Men 20–29", excellent: "> 2800 m", good: "2400–2800 m", average: "2200–2399 m", poor: "< 2200 m" },
  { group: "Women 20–29", excellent: "> 2300 m", good: "1900–2300 m", average: "1500–1899 m", poor: "< 1500 m" },
  { group: "Men 30–39", excellent: "> 2700 m", good: "2300–2700 m", average: "1900–2299 m", poor: "< 1900 m" },
  { group: "Women 30–39", excellent: "> 2200 m", good: "1700–2200 m", average: "1400–1699 m", poor: "< 1400 m" },
  { group: "Men 40–49", excellent: "> 2500 m", good: "2100–2500 m", average: "1700–2099 m", poor: "< 1700 m" },
  { group: "Women 40–49", excellent: "> 2000 m", good: "1500–2000 m", average: "1200–1499 m", poor: "< 1200 m" },
];

export default function VO2MaxGuide() {
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "VO2 Max Guide: Cooper Test, Calculation & How to Improve Max VO2 Levels",
    description:
      "Complete VO2 max guide — what it is, how to calculate VO2 max from the Cooper test, typical max VO2 levels by age, and training that reliably improves your score.",
    author: { "@type": "Organization", name: "Valorform" },
    publisher: {
      "@type": "Organization",
      name: "Valorform",
      logo: { "@type": "ImageObject", url: "https://valorform.com/logo.png" },
    },
    mainEntityOfPage: "https://valorform.com/guides/vo2-max",
    datePublished: "2026-07-02",
    dateModified: "2026-07-02",
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="VO2 Max Guide: Cooper Test, Calculation & Max VO2 Levels | Valorform"
        description="Complete VO2 max guide — how to calculate VO2 max from the Cooper test, typical max VO2 levels by age, and training that reliably improves your VO2 max score."
        path="/guides/vo2-max"
        ogType="article"
        jsonLd={[articleJsonLd, faqJsonLd]}
      />
      <Navigation />

      <main className="pt-32 pb-20 px-4">
        <article className="container mx-auto max-w-4xl">
          <header className="mb-10">
            <p className="text-sm uppercase tracking-wider text-primary mb-3">
              Performance Science Guide
            </p>
            <h1 className="text-4xl md:text-5xl font-bold mb-4 text-foreground">
              VO2 Max: The Complete Guide to the Cooper Test, Calculation &amp; Improving Max VO2 Levels
            </h1>
            <p className="text-lg text-muted-foreground">
              Everything you need to understand, measure, and improve your VO2 max — from
              the gold-standard lab protocol to the field-tested Cooper 12-minute run,
              age-adjusted score tables, and the exact training that lifts max VO2 levels.
            </p>
          </header>

          <section className="mb-10">
            <h2 className="text-3xl font-bold mb-4 text-foreground">What is VO2 max?</h2>
            <p className="text-muted-foreground leading-relaxed mb-3">
              VO2 max — sometimes written as{" "}
              <strong>VO 2 max test</strong> — is the maximum volume of oxygen your body
              can consume per minute during maximal effort, expressed in millilitres
              of oxygen per kilogram of body weight per minute (ml/kg/min). It reflects
              how efficiently your lungs, heart, blood, and mitochondria deliver and
              use oxygen when you push to your limit.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              A high VO2 max is strongly correlated with endurance performance and,
              independently, with all-cause mortality. It is the most-cited number in
              cardiorespiratory fitness research — which is why testing and improving
              it belongs in every serious training programme.
            </p>
          </section>

          <section className="mb-10">
            <h2 className="text-3xl font-bold mb-4 text-foreground">
              The VO2 max test: lab vs. field
            </h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              A proper laboratory VO2 max test uses a graded exercise protocol on a
              treadmill or cycle ergometer with a metabolic cart. Load is stepped up
              every 1–3 minutes until volitional exhaustion while inspired and expired
              gases are analysed breath by breath. When oxygen uptake plateaus despite
              rising workload, you have measured true VO2 max.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              If you cannot access a metabolic cart, the <strong>Cooper test</strong>{" "}
              is the most widely validated field alternative for estimating{" "}
              <strong>VO2 max</strong>.
            </p>
          </section>

          <section className="mb-10">
            <h2 className="text-3xl font-bold mb-4 text-foreground">
              Cooper test VO2 max: how to run it
            </h2>
            <p className="text-muted-foreground leading-relaxed mb-3">
              Developed by Dr. Kenneth Cooper in 1968 for the U.S. Air Force, the Cooper
              test measures the greatest distance you can cover on foot in exactly
              12 minutes on a flat, measured surface — ideally a 400 m running track.
            </p>
            <ol className="list-decimal list-inside space-y-2 text-muted-foreground mb-4">
              <li>Warm up for 10–15 minutes with easy jogging and drills.</li>
              <li>Start a stopwatch and run at the highest sustainable pace for 12 minutes.</li>
              <li>Mark the exact point where the 12 minutes ends.</li>
              <li>Measure the total distance covered in metres.</li>
              <li>Plug the distance into the Cooper VO2 max formula below.</li>
            </ol>
          </section>

          <section className="mb-10">
            <h2 className="text-3xl font-bold mb-4 text-foreground">
              Calculating VO2 max: the Cooper formula
            </h2>
            <Card className="bg-card border-primary/40 border-2 mb-4">
              <CardContent className="p-6 text-center">
                <p className="text-sm text-muted-foreground mb-2">
                  VO2 max estimate (ml/kg/min)
                </p>
                <p className="text-2xl md:text-3xl font-bold text-primary">
                  = (distance in metres − 504.9) / 44.73
                </p>
              </CardContent>
            </Card>
            <p className="text-muted-foreground leading-relaxed">
              Example: a runner covers 2 800 m in 12 minutes.{" "}
              <em>(2800 − 504.9) / 44.73 ≈ 51.3 ml/kg/min</em> — a solid recreational
              endurance level. When <strong>calculating VO2 max</strong> from the
              Cooper test, expect ± 10% accuracy versus a metabolic-cart measurement.
            </p>
          </section>

          <section className="mb-10">
            <h2 className="text-3xl font-bold mb-4 text-foreground">
              Max VO2 levels: age &amp; sex benchmarks (Cooper distance)
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left p-3 font-semibold text-foreground">Group</th>
                    <th className="text-left p-3 font-semibold text-foreground">Excellent</th>
                    <th className="text-left p-3 font-semibold text-foreground">Good</th>
                    <th className="text-left p-3 font-semibold text-foreground">Average</th>
                    <th className="text-left p-3 font-semibold text-foreground">Poor</th>
                  </tr>
                </thead>
                <tbody>
                  {cooperTable.map((row) => (
                    <tr key={row.group} className="border-b border-border/40">
                      <td className="p-3 text-muted-foreground">{row.group}</td>
                      <td className="p-3 text-muted-foreground">{row.excellent}</td>
                      <td className="p-3 text-muted-foreground">{row.good}</td>
                      <td className="p-3 text-muted-foreground">{row.average}</td>
                      <td className="p-3 text-muted-foreground">{row.poor}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="mb-10">
            <h2 className="text-3xl font-bold mb-4 text-foreground">
              How to improve your VO2 max
            </h2>
            <p className="text-muted-foreground leading-relaxed mb-3">
              The most effective way to raise <strong>max VO2 levels</strong> is a
              polarised mix of long, easy zone-2 sessions and short high-intensity
              intervals near VO2 max pace.
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground">
              <li>
                <strong>Zone 2 base:</strong> 3–4 sessions of 45–90 min at conversational pace per week.
              </li>
              <li>
                <strong>VO2 max intervals:</strong> 4–6 × 3–5 min at 90–95% HRmax, with equal recovery, once or twice per week.
              </li>
              <li>
                <strong>Strength work:</strong> heavy lower-body lifting 2×/week improves running economy and delays fatigue at high VO2 output.
              </li>
              <li>
                <strong>Consistency:</strong> expect 10–20% gains over 8–12 weeks in previously untrained individuals; trained athletes see 3–8% with disciplined periodisation.
              </li>
            </ul>
          </section>

          <section className="mb-10">
            <h2 className="text-3xl font-bold mb-4 text-foreground">FAQ</h2>
            <Accordion type="single" collapsible className="w-full">
              {faqs.map((f, i) => (
                <AccordionItem key={i} value={`item-${i}`}>
                  <AccordionTrigger className="text-left">{f.q}</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    {f.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>

          <Card className="bg-card border-primary border-2">
            <CardContent className="p-8 text-center">
              <h2 className="text-2xl md:text-3xl font-bold mb-3 text-primary">
                Get your real VO2 max measured in Munich
              </h2>
              <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
                Skip the estimation. Book a lab-grade VO2 max test with breath-by-breath
                gas analysis and get a training plan built around your true aerobic ceiling.
              </p>
              <div className="flex flex-wrap gap-3 justify-center">
                <Button asChild size="lg" className="shadow-accent-glow">
                  <Link to="/services/vo2-max">Book a VO2 Max Test</Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link to="/services/lactate-test">Add Lactate Threshold Testing</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </article>
      </main>

      <ScrollToTop />
      <Footer />
    </div>
  );
}

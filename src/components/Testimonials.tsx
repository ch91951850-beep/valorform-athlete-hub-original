import { Card, CardContent } from "@/components/ui/card";
import { Star } from "lucide-react";
import { useTranslation } from "react-i18next";

interface Testimonial {
  name: string;
  sport: string;
  headline: string;
  quote: string;
}

const DEFAULT: Testimonial[] = [
  {
    name: "Lukas M.",
    sport: "High School Football Player",
    headline: "Cut my 40-yard dash by 0.4 seconds",
    quote:
      "Data-backed football training in Munich changed how I read the game. Speed, agility and lactate testing gave me a real plan.",
  },
  {
    name: "Anna K.",
    sport: "Marathon Runner",
    headline: "Hit a sub-3:30 marathon with science-based pacing",
    quote:
      "Lactate threshold testing for runners is a game changer — every training zone finally makes sense.",
  },
  {
    name: "Marco S.",
    sport: "Fitness Enthusiast",
    headline: "Lost 9 kg and gained measurable strength",
    quote:
      "Personal training near me that actually tracks body composition and adjusts the plan monthly.",
  },
  {
    name: "Sofia R.",
    sport: "Triathlete",
    headline: "VO₂ max up 11% in one season",
    quote:
      "Lactate and VO2 max testing for runners and cyclists, plus nutrition coaching — finally a coach who proves what works.",
  },
];

export function Testimonials({
  title,
  subtitle,
  items = DEFAULT,
  className = "",
}: {
  title?: string;
  subtitle?: string;
  items?: Testimonial[];
  className?: string;
}) {
  const { t } = useTranslation();
  const resolvedTitle = title ?? t("testimonials.title", { defaultValue: "Real breakthroughs from real athletes" });
  const resolvedSubtitle =
    subtitle ?? t("testimonials.subtitle", { defaultValue: "Personal training in Munich, lactate threshold testing for runners, youth football coaching in Munich — here's what our clients say." });
  return (
    <section aria-labelledby="testimonials-heading" className={`py-20 px-4 ${className}`}>
      <div className="container mx-auto max-w-6xl">
        <h2 id="testimonials-heading" className="text-4xl md:text-5xl font-bold text-center mb-4 text-foreground">
          {resolvedTitle}
        </h2>
        <p className="text-center text-lg text-muted-foreground mb-12 max-w-3xl mx-auto">{resolvedSubtitle}</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {items.map((it, i) => (
            <Card
              key={i}
              className="bg-gradient-to-br from-card to-primary/5 border-border/40 hover:border-primary/50 transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10"
            >
              <CardContent className="p-6 flex flex-col h-full">
                <div className="flex gap-1 mb-4" aria-label="5 out of 5 stars" role="img">
                  {Array.from({ length: 5 }).map((_, s) => (
                    <Star key={s} className="h-5 w-5 fill-primary text-primary" aria-hidden="true" />
                  ))}
                </div>
                <h3 className="text-lg font-bold text-foreground leading-snug mb-3">{it.headline}</h3>
                <p className="text-sm text-muted-foreground mb-6 flex-1 leading-relaxed">"{it.quote}"</p>
                <div className="border-t border-border/40 pt-4">
                  <p className="font-semibold text-foreground text-sm">{it.name}</p>
                  <p className="text-xs text-muted-foreground">{it.sport}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Testimonials;

import { Card, CardContent } from "@/components/ui/card";
import { Check } from "lucide-react";

const INCLUDES: Record<string, { heading: string; bullets: string[] }> = {
  "body-composition": {
    heading: "Body Composition Analysis",
    bullets: [
      "Accurate body composition assessment",
      "Fat mass and lean mass evaluation",
      "Progress tracking baseline",
      "Professional measurement report",
    ],
  },
  evaluation: {
    heading: "Performance Assessment",
    bullets: [
      "Training and performance assessment",
      "Movement screening",
      "Goal and needs analysis",
      "Individual recommendations",
    ],
  },
  "fat-analysis": {
    heading: "Fat Analysis + Report",
    bullets: [
      "Detailed body fat assessment",
      "Comprehensive results report",
      "Key improvement areas identified",
      "Actionable recommendations",
    ],
  },
  "full-body-weight": {
    heading: "Full Athletic Evaluation (60 min)",
    bullets: [
      "Speed, agility, and power assessment",
      "Mobility and movement analysis",
      "Strength and conditioning evaluation",
      "Individual performance report",
    ],
  },
  "lactate-vo2": {
    heading: "Lactate + VO₂ Max Test",
    bullets: [
      "Laboratory-grade endurance testing",
      "Lactate threshold determination",
      "VO₂ max assessment",
      "Personalized training zone recommendations",
    ],
  },
  "lactate-test": {
    heading: "Lactate Test",
    bullets: [
      "Lactate threshold analysis",
      "Individual training zones",
      "Endurance performance insights",
      "Data-driven training recommendations",
    ],
  },
  "vo2-max": {
    heading: "VO₂ Max Test",
    bullets: [
      "Maximal oxygen uptake measurement",
      "Aerobic capacity benchmarking",
      "Training intensity zone mapping",
      "Personalized endurance recommendations",
    ],
  },
  "performance-diagnostic": {
    heading: "Performance Diagnostic",
    bullets: [
      "Athletic performance screening",
      "Identification of limiting factors",
      "Individual development roadmap",
      "Immediate coaching recommendations",
    ],
  },
  "football-training": {
    heading: "Football / Soccer Training",
    bullets: [
      "Technical skill development",
      "Passing, shooting, and ball control",
      "Position-specific training",
      "Decision-making under pressure",
      "Match-relevant drills",
      "Individual performance feedback",
    ],
  },
  "athletic-training": {
    heading: "Athletic Training",
    bullets: [
      "Sport-specific athletic development",
      "Speed, acceleration, and agility training",
      "Power and explosive performance development",
      "Strength and conditioning",
      "Injury risk reduction strategies",
      "Individualized coaching and programming",
    ],
  },
  "team-training": {
    heading: "Team Training",
    bullets: [
      "Customized team performance programs",
      "Speed, agility, and conditioning development",
      "Position-specific athletic preparation",
      "Pre-season and in-season training",
      "Performance testing and monitoring",
      "Flexible solutions for clubs and organizations",
    ],
  },
};

export const ServiceIncludes = ({ slug }: { slug: keyof typeof INCLUDES | string }) => {
  const data = INCLUDES[slug];
  if (!data) return null;
  return (
    <Card className="bg-card border-border mb-8">
      <CardContent className="p-8">
        <h2 className="text-2xl font-bold text-foreground mb-4">What's included</h2>
        <ul className="space-y-3">
          {data.bullets.map((b) => (
            <li key={b} className="flex items-start gap-3 text-muted-foreground">
              <Check className="h-5 w-5 text-primary mt-0.5 shrink-0" />
              <span>{b}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
};

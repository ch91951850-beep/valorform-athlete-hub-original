import svcAthletic from "@/assets/icons/svc-athletic.webp";
import svcEvaluation from "@/assets/icons/svc-evaluation.webp";
import svcFat from "@/assets/icons/svc-fat.webp";
import svcFootball from "@/assets/icons/svc-football.webp";
import svcBodyweight from "@/assets/icons/svc-bodyweight.webp";
import svcGym from "@/assets/icons/svc-gym.webp";
import svcLactate from "@/assets/icons/svc-lactate.webp";
import svcNutrition from "@/assets/icons/svc-nutrition.webp";
import svcDiagnostic from "@/assets/icons/svc-diagnostic.webp";
import svcPsychology from "@/assets/icons/svc-psychology.webp";
import svcVo2Max from "@/assets/icons/svc-vo2max.webp";

export interface ServiceIcon {
  art: string;
  color: string;
}

/** Single source of truth: service route → line-art icon + accent color token. */
export const SERVICE_ICONS: Record<string, ServiceIcon> = {
  "/categories/athletic-training": { art: svcAthletic, color: "var(--svc-athletic)" },
  "/services/evaluation": { art: svcEvaluation, color: "var(--svc-evaluation)" },
  "/services/fat-analysis": { art: svcFat, color: "var(--svc-fat)" },
  "/services/football-training": { art: svcFootball, color: "var(--svc-football)" },
  "/services/full-body-weight": { art: svcBodyweight, color: "var(--svc-bodyweight)" },
  "/services/gym-training": { art: svcGym, color: "var(--svc-gym)" },
  "/services/lactate-test": { art: svcLactate, color: "var(--svc-lactate)" },
  "/services/nutrition": { art: svcNutrition, color: "var(--svc-nutrition)" },
  "/services/performance-diagnostic": { art: svcDiagnostic, color: "var(--svc-diagnostic)" },
  "/services/psychology": { art: svcPsychology, color: "var(--svc-psychology)" },
  "/services/vo2-max": { art: svcVo2Max, color: "var(--svc-vo2max)" },
};

export const getServiceIcon = (path: string): ServiceIcon | undefined => SERVICE_ICONS[path];

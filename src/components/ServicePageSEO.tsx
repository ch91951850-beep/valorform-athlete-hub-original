import { SEO } from "@/components/SEO";
import { AvailabilityBadges } from "@/components/AvailabilityBadges";
import { useTranslation } from "react-i18next";
import { TEST_PRICES } from "@/data/prices";


/**
 * Per-service SEO metadata + Service JSON-LD. One entry per
 * /services/:slug route. Keeps titles <60 chars and descriptions
 * <160 chars so the scanner's metadata_quality check passes, and
 * gives every route unique og:title / og:description / canonical
 * (the social_preview check).
 */
type Meta = {
  title: string;
  description: string;
  path: string;
  serviceName: string;
  serviceType: string;
  price?: number;
  /** Munich in-person availability */
  inPerson?: boolean;
  /** Online (remote) availability */
  online?: boolean;
};

const META: Record<string, Meta> = {
  evaluation: {
    title: "Performance Assessment Munich — €69 | Valorform",
    description: "60-min Performance Assessment in Munich: movement screen, baseline metrics, personalised plan. €69.",
    path: "/services/evaluation",
    serviceName: "Performance Assessment",
    serviceType: "Performance Assessment",
    price: TEST_PRICES.evaluation,
    inPerson: true,
  },
  "fat-analysis": {
    title: "Fat Analysis & Body Report Munich — €49 | Valorform",
    description: "Skinfold + bioimpedance fat analysis and body composition report in Munich. €49.",
    path: "/services/fat-analysis",
    serviceName: "Fat Analysis & Body Composition Report",
    serviceType: "Body Composition Analysis",
    price: TEST_PRICES.fatAnalysis,
    inPerson: true,
  },
  "football-training": {
    title: "Football Coaching Munich — Solo & Group | Valorform",
    description: "Science-based football individual coaching in Munich. Striker, dual, solo and small-group sessions for amateurs and elite.",
    path: "/services/football-training",
    serviceName: "Football Individual Coaching",
    serviceType: "Football Coaching",
    inPerson: true,
  },
  "full-body-weight": {
    title: "Body Composition / Weight Test Munich — €35 | Valorform",
    description: "Weight, body composition and circumference test in Munich. Quick, science-based baseline.",
    path: "/services/full-body-weight",
    serviceName: "Body Composition & Weight Test",
    serviceType: "Body Measurement",
    price: TEST_PRICES.bodyComp,
    inPerson: true,
  },
  "gym-training": {
    title: "Strength & Gym Training Munich | Valorform",
    description: "Personalised gym and strength programmes in Munich or online for fitness enthusiasts and athletes.",
    path: "/services/gym-training",
    serviceName: "Strength & Gym Training",
    serviceType: "Strength Training",
    inPerson: true,
    online: true,
  },
  "lactate-test": {
    title: "Lactate Test Munich — €129 | Valorform",
    description: "Step-test lactate diagnostic in Munich: aerobic, anaerobic and threshold zones. €129.",
    path: "/services/lactate-test",
    serviceName: "Lactate Test",
    serviceType: "Lactate Threshold Testing",
    price: TEST_PRICES.lactate,
    inPerson: true,
  },
  nutrition: {
    title: "Sports Nutrition Coaching Munich | Valorform",
    description: "1:1 sports nutrition coaching in Munich or online — fuelling, body composition and recovery plans.",
    path: "/services/nutrition",
    serviceName: "Sports Nutrition Coaching",
    serviceType: "Nutrition Coaching",
    inPerson: true,
    online: true,
  },
  "performance-diagnostic": {
    title: "Performance Diagnostic Munich — €349 | Valorform",
    description: "Compact performance diagnostic in Munich for trainable strengths and weaknesses. €349.",
    path: "/services/performance-diagnostic",
    serviceName: "Performance Diagnostic",
    serviceType: "Performance Testing",
    price: TEST_PRICES.perfDiag,
    inPerson: true,
  },
  psychology: {
    title: "Sports Psychology Session Munich — €45 | Valorform",
    description: "1:1 sports psychology session in Munich or online for focus, motivation and competition mindset. €45.",
    path: "/services/psychology",
    serviceName: "Sports Psychology Session",
    serviceType: "Sports Psychology",
    price: TEST_PRICES.psychology,
    inPerson: true,
    online: true,
  },
  "vo2-max": {
    title: "VO2 Max Test Munich — €149 | Valorform",
    description: "Maximal aerobic capacity (VO2 max) test in Munich with personalised training zones. €149.",
    path: "/services/vo2-max",
    serviceName: "VO2 Max Test",
    serviceType: "VO2 Max Testing",
    price: TEST_PRICES.vo2,
    inPerson: true,
  },
};


/** Map service slug → i18n key under `seo.*` for localized title/description. */
const SEO_I18N_KEY: Record<string, string> = {
  evaluation: "perfAssess",
  "fat-analysis": "fatAnalysis",
  "football-training": "football",
  "full-body-weight": "fullBody",
  "gym-training": "gym",
  "lactate-test": "lactate",
  nutrition: "nutrition",
  "performance-diagnostic": "perfDiag",
  psychology: "psychology",
  "vo2-max": "vo2max",
};

export function ServicePageSEO({ slug }: { slug: keyof typeof META }) {
  const { t, i18n } = useTranslation();
  const m = META[slug];
  if (!m) return null;
  // Prefer localized title/description when an i18n key exists; fall back to EN META.
  const i18nKey = SEO_I18N_KEY[slug];
  const localizedTitle = i18nKey ? t(`seo.${i18nKey}.title`, { defaultValue: m.title }) : m.title;
  const localizedDesc = i18nKey ? t(`seo.${i18nKey}.description`, { defaultValue: m.description }) : m.description;
  const title = localizedTitle || m.title;
  const description = localizedDesc || m.description;
  // Touch i18n.language so Helmet re-renders when language switches.
  void i18n.language;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: m.serviceName,
    serviceType: m.serviceType,
    url: `https://valorform.com${m.path}`,
    areaServed: { "@type": "City", name: "Munich" },
    provider: {
      "@type": "LocalBusiness",
      name: "Valorform",
      url: "https://valorform.com/",
    },
    ...(m.price ? {
      offers: {
        "@type": "Offer",
        price: String(m.price),
        priceCurrency: "EUR",
        url: `https://valorform.com${m.path}`,
        availability: "https://schema.org/InStock",
      },
    } : {}),
  };
  return <SEO title={title} description={description} path={m.path} jsonLd={jsonLd} />;
}

/**
 * Availability badges (Munich / Online) for a service page, sourced
 * from the same metadata that drives SEO. Matches the UI used on
 * /view-plans so users see consistent availability cues everywhere.
 */
export function ServiceAvailabilityBadges({
  slug,
  className,
}: {
  slug: keyof typeof META;
  className?: string;
}) {
  const m = META[slug];
  if (!m) return null;
  return (
    <AvailabilityBadges
      inPerson={m.inPerson ?? true}
      online={m.online ?? false}
      className={className}
    />
  );
}

export { META as SERVICE_SEO_META };


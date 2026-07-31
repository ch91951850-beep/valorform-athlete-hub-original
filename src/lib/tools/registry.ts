/**
 * Scalable calculator registry for the "Tools & Resources" hub.
 *
 * Every calculator is a pure data entry: input fields, a compute function and
 * the ids of related services/articles. Adding a new tool = adding one object
 * here plus its i18n block under `tools.items.<slug>` in the four locale files.
 * No new page component, no routing change, no redesign.
 *
 * Rendering, SEO (title/description/canonical/OG/Twitter/breadcrumb + FAQ
 * schema), FAQ block, CTA and internal links are handled generically by
 * src/pages/tools/ToolPage.tsx.
 */

export type ToolCategory = "nutrition" | "performance" | "body";

export interface ToolField {
  key: string;
  type: "number" | "select";
  unit?: string;
  min?: number;
  max?: number;
  step?: number;
  defaultValue: number | string;
  /** Option values for `select` fields; labels live in i18n `tools.options`. */
  options?: string[];
  optional?: boolean;
}

export interface ToolResult {
  /** i18n key under `tools.results` */
  labelKey: string;
  value: string;
  unit?: string;
}

export interface ToolOutput {
  results: ToolResult[];
  /** i18n key under `tools.items.<slug>.advice` */
  adviceKey: string;
}

export interface ToolDef {
  slug: string;
  category: ToolCategory;
  icon: string;
  fields: ToolField[];
  compute: (v: Record<string, number | string>) => ToolOutput;
  relatedServices: string[];
  relatedPosts: string[];
}

const num = (v: number | string) => (typeof v === "number" ? v : parseFloat(String(v)) || 0);
const round = (n: number, d = 0) => {
  const f = 10 ** d;
  return String(Math.round(n * f) / f);
};

export const TOOL_CATEGORIES: ToolCategory[] = ["nutrition", "performance", "body"];

export const TOOLS: ToolDef[] = [
  {
    slug: "protein-calculator",
    category: "nutrition",
    icon: "🥩",
    relatedServices: ["nutrition", "fat-analysis"],
    relatedPosts: ["nutrition-for-endurance"],
    fields: [
      { key: "age", type: "number", unit: "yrs", min: 10, max: 80, defaultValue: 22 },
      { key: "gender", type: "select", options: ["male", "female"], defaultValue: "male" },
      { key: "weight", type: "number", unit: "kg", min: 30, max: 160, defaultValue: 72 },
      { key: "sessions", type: "number", unit: "x/week", min: 0, max: 14, defaultValue: 4 },
      { key: "goal", type: "select", options: ["maintain", "gain", "lose"], defaultValue: "maintain" },
    ],
    compute: (v) => {
      const weight = num(v.weight);
      const sessions = num(v.sessions);
      const age = num(v.age);
      let gPerKg = v.goal === "gain" ? 2.0 : v.goal === "lose" ? 2.2 : 1.6;
      if (sessions >= 5) gPerKg += 0.1;
      if (age >= 40) gPerKg += 0.1;
      const daily = weight * gPerKg;
      return {
        results: [
          { labelKey: "dailyProtein", value: round(daily), unit: "g" },
          { labelKey: "perKg", value: round(gPerKg, 1), unit: "g/kg" },
          { labelKey: "perMeal", value: round(daily / 4), unit: "g" },
          { labelKey: "postTraining", value: round(Math.min(40, weight * 0.4)), unit: "g" },
        ],
        adviceKey: String(v.goal),
      };
    },
  },
  {
    slug: "hydration-calculator",
    category: "nutrition",
    icon: "💧",
    relatedServices: ["nutrition", "performance-diagnostic"],
    relatedPosts: ["nutrition-for-endurance"],
    fields: [
      { key: "weight", type: "number", unit: "kg", min: 30, max: 160, defaultValue: 72 },
      { key: "temperature", type: "number", unit: "°C", min: -5, max: 45, defaultValue: 20 },
      { key: "duration", type: "number", unit: "min", min: 0, max: 300, defaultValue: 90 },
    ],
    compute: (v) => {
      const weight = num(v.weight);
      const temp = num(v.temperature);
      const hours = num(v.duration) / 60;
      const baseline = weight * 35;
      const training = hours * 600;
      const heat = Math.max(0, temp - 20) * 40;
      const total = baseline + training + heat;
      const sodium = hours * (temp >= 25 ? 800 : 500);
      return {
        results: [
          { labelKey: "dailyFluid", value: round(total / 1000, 1), unit: "L" },
          { labelKey: "duringTraining", value: round(training + heat), unit: "ml" },
          { labelKey: "sodium", value: round(sodium), unit: "mg" },
          { labelKey: "perQuarter", value: round((training + heat) / 4), unit: "ml" },
        ],
        adviceKey: temp >= 25 ? "hot" : temp <= 8 ? "cold" : "normal",
      };
    },
  },
  {
    slug: "sprint-speed-calculator",
    category: "performance",
    icon: "⚡",
    relatedServices: ["football-training", "performance-diagnostic"],
    relatedPosts: ["improve-vo2max"],
    fields: [
      { key: "t5", type: "number", unit: "s", min: 0, max: 5, step: 0.01, defaultValue: 1.05 },
      { key: "t10", type: "number", unit: "s", min: 0, max: 6, step: 0.01, defaultValue: 1.78 },
      { key: "t20", type: "number", unit: "s", min: 0, max: 8, step: 0.01, defaultValue: 3.05 },
      { key: "t30", type: "number", unit: "s", min: 0, max: 10, step: 0.01, defaultValue: 4.25 },
      { key: "t40", type: "number", unit: "s", min: 0, max: 12, step: 0.01, defaultValue: 5.45 },
    ],
    compute: (v) => {
      const t10 = num(v.t10);
      const t30 = num(v.t30);
      const t40 = num(v.t40);
      const avg = t40 > 0 ? 40 / t40 : 0;
      const flying = t40 > t30 ? 10 / (t40 - t30) : 0;
      const accel = t10 > 0 ? 10 / t10 : 0;
      const ratio = flying > 0 ? accel / flying : 0;
      return {
        results: [
          { labelKey: "avgSpeed", value: round(avg, 2), unit: "m/s" },
          { labelKey: "topSpeed", value: round(flying * 3.6, 1), unit: "km/h" },
          { labelKey: "accelSpeed", value: round(accel, 2), unit: "m/s" },
          { labelKey: "accelIndex", value: round(ratio * 100), unit: "%" },
        ],
        adviceKey: ratio >= 0.72 ? "accelDominant" : ratio <= 0.62 ? "speedDominant" : "balanced",
      };
    },
  },
  {
    slug: "training-load-calculator",
    category: "performance",
    icon: "📈",
    relatedServices: ["performance-diagnostic", "gym-training"],
    relatedPosts: ["lactate-threshold-training"],
    fields: [
      { key: "duration", type: "number", unit: "min", min: 5, max: 300, defaultValue: 90 },
      { key: "rpe", type: "number", unit: "1-10", min: 1, max: 10, defaultValue: 7 },
      { key: "weeklySessions", type: "number", unit: "x/week", min: 1, max: 14, defaultValue: 4 },
    ],
    compute: (v) => {
      const load = num(v.duration) * num(v.rpe);
      const weekly = load * num(v.weeklySessions);
      const monotony = num(v.weeklySessions) >= 6 ? 2.1 : num(v.weeklySessions) >= 4 ? 1.6 : 1.2;
      return {
        results: [
          { labelKey: "sessionLoad", value: round(load), unit: "AU" },
          { labelKey: "weeklyLoad", value: round(weekly), unit: "AU" },
          { labelKey: "monotony", value: round(monotony, 1) },
          { labelKey: "recoveryHours", value: round(load >= 700 ? 48 : load >= 400 ? 24 : 12), unit: "h" },
        ],
        adviceKey: load >= 700 ? "high" : load >= 400 ? "moderate" : "low",
      };
    },
  },
];

export const getTool = (slug?: string) => TOOLS.find((t) => t.slug === slug);
export const toolsByCategory = (c: ToolCategory) => TOOLS.filter((t) => t.category === c);

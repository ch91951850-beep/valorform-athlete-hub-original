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
    relatedServices: ["nutrition", "fat-analysis", "gym-training"],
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
    relatedServices: ["nutrition", "performance-diagnostic", "football-training"],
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
    relatedServices: ["football-training", "performance-diagnostic", "gym-training"],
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
    relatedServices: ["performance-diagnostic", "psychology", "gym-training", "football-training"],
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
  {
    slug: "calorie-macro-calculator",
    category: "nutrition",
    icon: "🍽️",
    relatedServices: ["nutrition", "fat-analysis", "psychology"],
    relatedPosts: ["nutrition-for-endurance"],
    fields: [
      { key: "age", type: "number", unit: "yrs", min: 10, max: 80, defaultValue: 22 },
      { key: "gender", type: "select", options: ["male", "female"], defaultValue: "male" },
      { key: "weight", type: "number", unit: "kg", min: 30, max: 160, defaultValue: 72 },
      { key: "height", type: "number", unit: "cm", min: 120, max: 220, defaultValue: 178 },
      { key: "sessions", type: "number", unit: "x/week", min: 0, max: 14, defaultValue: 4 },
      { key: "goal", type: "select", options: ["maintain", "gain", "lose"], defaultValue: "maintain" },
    ],
    compute: (v) => {
      const w = num(v.weight);
      const h = num(v.height);
      const a = num(v.age);
      const bmr = v.gender === "female" ? 10 * w + 6.25 * h - 5 * a - 161 : 10 * w + 6.25 * h - 5 * a + 5;
      const s = num(v.sessions);
      const factor = s >= 6 ? 1.8 : s >= 4 ? 1.65 : s >= 2 ? 1.5 : 1.35;
      const maintenance = bmr * factor;
      const target = v.goal === "gain" ? maintenance + 350 : v.goal === "lose" ? maintenance - 450 : maintenance;
      const protein = w * (v.goal === "lose" ? 2.2 : 1.8);
      const fat = w * 1.0;
      const carbs = Math.max(0, (target - protein * 4 - fat * 9) / 4);
      return {
        results: [
          { labelKey: "maintenanceKcal", value: round(maintenance), unit: "kcal" },
          { labelKey: "targetKcal", value: round(target), unit: "kcal" },
          { labelKey: "proteinG", value: round(protein), unit: "g" },
          { labelKey: "carbsG", value: round(carbs), unit: "g" },
          { labelKey: "fatG", value: round(fat), unit: "g" },
        ],
        adviceKey: v.goal === "gain" ? "gain" : v.goal === "lose" ? "lose" : "maintain",
      };
    },
  },
  {
    slug: "bmi-calculator",
    category: "body",
    icon: "⚖️",
    relatedServices: ["fat-analysis", "evaluation", "nutrition", "full-body-weight"],
    relatedPosts: ["nutrition-for-endurance"],
    fields: [
      { key: "weight", type: "number", unit: "kg", min: 30, max: 200, defaultValue: 72 },
      { key: "height", type: "number", unit: "cm", min: 120, max: 220, defaultValue: 178 },
    ],
    compute: (v) => {
      const w = num(v.weight);
      const h = num(v.height) / 100;
      const bmi = h > 0 ? w / (h * h) : 0;
      return {
        results: [
          { labelKey: "bmi", value: round(bmi, 1) },
          { labelKey: "healthyMin", value: round(18.5 * h * h, 1), unit: "kg" },
          { labelKey: "healthyMax", value: round(24.9 * h * h, 1), unit: "kg" },
        ],
        adviceKey: bmi >= 25 ? "high" : bmi < 18.5 ? "low" : "normal",
      };
    },
  },
  {
    slug: "body-fat-calculator",
    category: "body",
    icon: "📏",
    relatedServices: ["fat-analysis", "nutrition", "full-body-weight", "evaluation"],
    relatedPosts: ["nutrition-for-endurance"],
    fields: [
      { key: "gender", type: "select", options: ["male", "female"], defaultValue: "male" },
      { key: "weight", type: "number", unit: "kg", min: 30, max: 200, defaultValue: 72 },
      { key: "height", type: "number", unit: "cm", min: 120, max: 220, defaultValue: 178 },
      { key: "waist", type: "number", unit: "cm", min: 50, max: 160, defaultValue: 80 },
      { key: "neck", type: "number", unit: "cm", min: 25, max: 60, defaultValue: 38 },
      { key: "hip", type: "number", unit: "cm", min: 60, max: 170, defaultValue: 95, optional: true },
    ],
    compute: (v) => {
      const h = num(v.height);
      const waist = num(v.waist);
      const neck = num(v.neck);
      const hip = num(v.hip);
      const log10 = Math.log10;
      let bf =
        v.gender === "female"
          ? 495 / (1.29579 - 0.35004 * log10(Math.max(1, waist + hip - neck)) + 0.221 * log10(h)) - 450
          : 495 / (1.0324 - 0.19077 * log10(Math.max(1, waist - neck)) + 0.15456 * log10(h)) - 450;
      bf = Math.min(60, Math.max(3, bf));
      const w = num(v.weight);
      return {
        results: [
          { labelKey: "bodyFat", value: round(bf, 1), unit: "%" },
          { labelKey: "fatMass", value: round((w * bf) / 100, 1), unit: "kg" },
          { labelKey: "leanMass", value: round(w - (w * bf) / 100, 1), unit: "kg" },
        ],
        adviceKey: bf >= (v.gender === "female" ? 30 : 22) ? "high" : bf <= (v.gender === "female" ? 16 : 8) ? "low" : "normal",
      };
    },
  },
  {
    slug: "vo2-max-calculator",
    category: "performance",
    icon: "🫁",
    relatedServices: ["vo2-max", "performance-diagnostic", "football-training", "lactate-test"],
    relatedPosts: ["improve-vo2max"],
    fields: [
      { key: "age", type: "number", unit: "yrs", min: 10, max: 80, defaultValue: 22 },
      { key: "restingHr", type: "number", unit: "bpm", min: 30, max: 110, defaultValue: 58 },
      { key: "cooperDistance", type: "number", unit: "m", min: 800, max: 5000, step: 10, defaultValue: 2800 },
    ],
    compute: (v) => {
      const age = num(v.age);
      const rhr = num(v.restingHr);
      const maxHr = 208 - 0.7 * age;
      const hrVo2 = 15.3 * (maxHr / Math.max(30, rhr));
      const cooper = (num(v.cooperDistance) - 504.9) / 44.73;
      const avg = (hrVo2 + cooper) / 2;
      return {
        results: [
          { labelKey: "vo2max", value: round(avg, 1), unit: "ml/kg/min" },
          { labelKey: "vo2Cooper", value: round(cooper, 1), unit: "ml/kg/min" },
          { labelKey: "vo2Hr", value: round(hrVo2, 1), unit: "ml/kg/min" },
          { labelKey: "estMaxHr", value: round(maxHr), unit: "bpm" },
        ],
        adviceKey: avg >= 55 ? "high" : avg >= 45 ? "normal" : "low",
      };
    },
  },
  {
    slug: "heart-rate-zones-calculator",
    category: "performance",
    icon: "❤️",
    relatedServices: ["lactate-test", "performance-diagnostic", "gym-training", "vo2-max"],
    relatedPosts: ["lactate-threshold-training"],
    fields: [
      { key: "age", type: "number", unit: "yrs", min: 10, max: 80, defaultValue: 22 },
      { key: "restingHr", type: "number", unit: "bpm", min: 30, max: 110, defaultValue: 58 },
    ],
    compute: (v) => {
      const age = num(v.age);
      const rhr = num(v.restingHr);
      const maxHr = 208 - 0.7 * age;
      const reserve = maxHr - rhr;
      const z = (lo: number, hi: number) => `${Math.round(rhr + reserve * lo)}–${Math.round(rhr + reserve * hi)}`;
      return {
        results: [
          { labelKey: "zone1", value: z(0.5, 0.6), unit: "bpm" },
          { labelKey: "zone2", value: z(0.6, 0.7), unit: "bpm" },
          { labelKey: "zone3", value: z(0.7, 0.8), unit: "bpm" },
          { labelKey: "zone4", value: z(0.8, 0.9), unit: "bpm" },
          { labelKey: "zone5", value: z(0.9, 1.0), unit: "bpm" },
        ],
        adviceKey: rhr <= 55 ? "high" : rhr >= 75 ? "low" : "normal",
      };
    },
  },
  {
    slug: "one-rep-max-calculator",
    category: "performance",
    icon: "🏋️",
    relatedServices: ["gym-training", "full-body-weight", "performance-diagnostic", "evaluation"],
    relatedPosts: ["improve-vo2max"],
    fields: [
      { key: "weightLifted", type: "number", unit: "kg", min: 10, max: 400, step: 0.5, defaultValue: 80 },
      { key: "reps", type: "number", unit: "reps", min: 1, max: 15, defaultValue: 5 },
    ],
    compute: (v) => {
      const w = num(v.weightLifted);
      const r = Math.min(15, Math.max(1, num(v.reps)));
      const oneRm = w * (1 + r / 30);
      return {
        results: [
          { labelKey: "oneRm", value: round(oneRm, 1), unit: "kg" },
          { labelKey: "load90", value: round(oneRm * 0.9, 1), unit: "kg" },
          { labelKey: "load80", value: round(oneRm * 0.8, 1), unit: "kg" },
          { labelKey: "load70", value: round(oneRm * 0.7, 1), unit: "kg" },
        ],
        adviceKey: r >= 10 ? "low" : r >= 5 ? "normal" : "high",
      };
    },
  },
];

export const getTool = (slug?: string) => TOOLS.find((t) => t.slug === slug);
export const toolsByCategory = (c: ToolCategory) => TOOLS.filter((t) => t.category === c);
/**
 * Example table under each calculator: one input is varied across typical
 * values, every other input keeps its default, and the rows are computed with
 * the tool's own formula, so the table can never disagree with the calculator.
 */
export const TOOL_TABLES: Record<string, { vary: string; values: number[] }> = {
  "protein-calculator": { vary: "weight", values: [60, 70, 80, 90, 100] },
  "hydration-calculator": { vary: "duration", values: [30, 60, 90, 120, 150] },
  "sprint-speed-calculator": { vary: "t10", values: [1.6, 1.7, 1.8, 1.9, 2.0] },
  "training-load-calculator": { vary: "rpe", values: [3, 5, 7, 9] },
  "calorie-macro-calculator": { vary: "weight", values: [60, 70, 80, 90, 100] },
  "bmi-calculator": { vary: "weight", values: [60, 70, 80, 90, 100] },
  "body-fat-calculator": { vary: "waist", values: [75, 80, 85, 90, 95, 100] },
  "vo2-max-calculator": { vary: "cooperDistance", values: [1600, 2000, 2400, 2800, 3200, 3600] },
  "heart-rate-zones-calculator": { vary: "age", values: [20, 30, 40, 50, 60] },
  "one-rep-max-calculator": { vary: "reps", values: [2, 3, 5, 8, 10, 12] },
};

/** Rows of the example table for a tool, or null when it has none. */
export function toolTableRows(tool: ToolDef): Array<{ input: number; results: ToolResult[] }> | null {
  const table = TOOL_TABLES[tool.slug];
  const field = table && tool.fields.find((f) => f.key === table.vary);
  if (!table || !field) return null;
  const defaults = Object.fromEntries(tool.fields.map((f) => [f.key, f.defaultValue]));
  return table.values.map((input) => ({ input, results: tool.compute({ ...defaults, [table.vary]: input }).results }));
}

export const toolsForService = (serviceSlug: string) => TOOLS.filter((t) => t.relatedServices.includes(serviceSlug));


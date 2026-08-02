/**
 * Benchmark & standards registry.
 *
 * Each entry is pure data: one or more comparison tables (rows = age group or
 * playing position, columns = performance level) plus links to the calculators
 * and services that help an athlete improve the metric.
 *
 * Adding a benchmark = adding one object here + its i18n block under
 * `benchmarks.items.<slug>` in the four locale files. Rendering, SEO,
 * breadcrumbs, JSON-LD (Dataset + BreadcrumbList + FAQPage) and internal
 * linking are handled generically by src/pages/benchmarks/BenchmarkPage.tsx.
 */

export type BenchmarkCategory = "speed" | "endurance" | "power" | "strength" | "body";

export type RowKind = "age" | "position";

export interface BenchmarkTable {
  /** i18n key under `benchmarks.tables` */
  key: string;
  rowKind: RowKind;
  /** unit shown in the header, e.g. "s", "cm", "ml/kg/min" */
  unit: string;
  /** true when a bigger number is a better result */
  higherIsBetter: boolean;
  /** column keys -> i18n `benchmarks.levels.<key>` */
  levels: string[];
  /** row key -> i18n `benchmarks.groups.<key>` or `benchmarks.positions.<key>` */
  rows: { key: string; values: (number | string)[] }[];
}

export interface BenchmarkDef {
  slug: string;
  category: BenchmarkCategory;
  icon: string;
  tables: BenchmarkTable[];
  relatedTools: string[];
  relatedServices: string[];
  relatedPosts: string[];
}

export const BENCHMARK_CATEGORIES: BenchmarkCategory[] = [
  "speed",
  "endurance",
  "power",
  "strength",
  "body",
];

const LEVELS = ["developing", "club", "regional", "elite"];
const AGES = ["u12", "u14", "u16", "u18", "senior"];
const POSITIONS = ["goalkeeper", "centreBack", "fullBack", "midfielder", "winger", "striker"];

const ageTable = (
  key: string,
  unit: string,
  higherIsBetter: boolean,
  values: Record<string, (number | string)[]>,
): BenchmarkTable => ({
  key,
  rowKind: "age",
  unit,
  higherIsBetter,
  levels: LEVELS,
  rows: AGES.map((a) => ({ key: a, values: values[a] })),
});

const positionTable = (
  key: string,
  unit: string,
  higherIsBetter: boolean,
  values: Record<string, (number | string)[]>,
): BenchmarkTable => ({
  key,
  rowKind: "position",
  unit,
  higherIsBetter,
  levels: LEVELS,
  rows: POSITIONS.map((p) => ({ key: p, values: values[p] })),
});

export const BENCHMARKS: BenchmarkDef[] = [
  {
    slug: "10m-sprint-standards",
    category: "speed",
    icon: "⚡",
    relatedTools: ["sprint-speed-calculator"],
    relatedServices: ["football-training", "athletic-training"],
    relatedPosts: [],
    tables: [
      ageTable("byAge", "s", false, {
        u12: [2.25, 2.15, 2.05, 1.98],
        u14: [2.15, 2.05, 1.95, 1.88],
        u16: [2.05, 1.95, 1.86, 1.78],
        u18: [1.98, 1.90, 1.82, 1.74],
        senior: [1.95, 1.87, 1.79, 1.71],
      }),
    ],
  },
  {
    slug: "30m-sprint-standards",
    category: "speed",
    icon: "🏃",
    relatedTools: ["sprint-speed-calculator"],
    relatedServices: ["football-training", "athletic-training"],
    relatedPosts: [],
    tables: [
      ageTable("byAge", "s", false, {
        u12: [5.60, 5.35, 5.10, 4.90],
        u14: [5.25, 5.00, 4.78, 4.58],
        u16: [4.95, 4.72, 4.50, 4.32],
        u18: [4.75, 4.55, 4.35, 4.18],
        senior: [4.70, 4.50, 4.30, 4.12],
      }),
      positionTable("byPosition", "s", false, {
        goalkeeper: [4.85, 4.65, 4.48, 4.32],
        centreBack: [4.78, 4.58, 4.38, 4.22],
        fullBack: [4.68, 4.48, 4.28, 4.10],
        midfielder: [4.75, 4.55, 4.34, 4.18],
        winger: [4.62, 4.42, 4.22, 4.05],
        striker: [4.65, 4.45, 4.25, 4.08],
      }),
    ],
  },
  {
    slug: "505-agility-standards",
    category: "speed",
    icon: "🔄",
    relatedTools: ["sprint-speed-calculator"],
    relatedServices: ["football-training", "athletic-training"],
    relatedPosts: [],
    tables: [
      ageTable("byAge", "s", false, {
        u12: [3.05, 2.92, 2.80, 2.70],
        u14: [2.90, 2.78, 2.66, 2.56],
        u16: [2.75, 2.63, 2.52, 2.42],
        u18: [2.68, 2.56, 2.45, 2.35],
        senior: [2.65, 2.53, 2.42, 2.32],
      }),
    ],
  },
  {
    slug: "vo2max-standards",
    category: "endurance",
    icon: "🫁",
    relatedTools: ["vo2-max-calculator", "heart-rate-zones-calculator"],
    relatedServices: ["vo2-max", "performance-diagnostic", "athletic-training"],
    relatedPosts: ["improve-vo2max"],
    tables: [
      ageTable("byAge", "ml/kg/min", true, {
        u12: [40, 45, 49, 53],
        u14: [43, 48, 53, 57],
        u16: [46, 51, 56, 60],
        u18: [48, 54, 59, 64],
        senior: [46, 53, 58, 64],
      }),
      positionTable("byPosition", "ml/kg/min", true, {
        goalkeeper: [42, 46, 50, 54],
        centreBack: [46, 51, 55, 59],
        fullBack: [49, 55, 60, 65],
        midfielder: [50, 56, 61, 66],
        winger: [49, 55, 60, 64],
        striker: [47, 52, 57, 61],
      }),
    ],
  },
  {
    slug: "yo-yo-test-standards",
    category: "endurance",
    icon: "📈",
    relatedTools: ["vo2-max-calculator"],
    relatedServices: ["athletic-training", "football-training"],
    relatedPosts: ["improve-vo2max"],
    tables: [
      ageTable("byAge", "m", true, {
        u12: [600, 880, 1160, 1400],
        u14: [880, 1200, 1520, 1800],
        u16: [1160, 1520, 1880, 2160],
        u18: [1440, 1800, 2160, 2480],
        senior: [1520, 1880, 2240, 2600],
      }),
    ],
  },
  {
    slug: "lactate-threshold-standards",
    category: "endurance",
    icon: "🧪",
    relatedTools: ["heart-rate-zones-calculator"],
    relatedServices: ["lactate-test", "performance-diagnostic"],
    relatedPosts: ["lactate-threshold-training"],
    tables: [
      ageTable("byAge", "km/h", true, {
        u12: [8.5, 9.5, 10.5, 11.3],
        u14: [9.5, 10.5, 11.5, 12.3],
        u16: [10.5, 11.5, 12.5, 13.3],
        u18: [11.0, 12.2, 13.2, 14.2],
        senior: [11.2, 12.4, 13.5, 14.6],
      }),
    ],
  },
  {
    slug: "vertical-jump-standards",
    category: "power",
    icon: "🦘",
    relatedTools: ["one-rep-max-calculator"],
    relatedServices: ["athletic-training", "gym-training"],
    relatedPosts: [],
    tables: [
      ageTable("byAge", "cm", true, {
        u12: [22, 27, 32, 37],
        u14: [27, 33, 39, 44],
        u16: [33, 39, 45, 51],
        u18: [37, 44, 51, 58],
        senior: [38, 45, 53, 61],
      }),
      positionTable("byPosition", "cm", true, {
        goalkeeper: [40, 47, 54, 62],
        centreBack: [39, 46, 53, 61],
        fullBack: [36, 43, 50, 57],
        midfielder: [35, 42, 49, 56],
        winger: [37, 44, 51, 58],
        striker: [39, 46, 53, 60],
      }),
    ],
  },
  {
    slug: "broad-jump-standards",
    category: "power",
    icon: "📏",
    relatedTools: ["one-rep-max-calculator"],
    relatedServices: ["athletic-training", "full-body-weight"],
    relatedPosts: [],
    tables: [
      ageTable("byAge", "cm", true, {
        u12: [140, 160, 180, 198],
        u14: [160, 182, 203, 222],
        u16: [182, 203, 224, 244],
        u18: [196, 218, 240, 262],
        senior: [200, 222, 245, 268],
      }),
    ],
  },
  {
    slug: "squat-strength-standards",
    category: "strength",
    icon: "🏋️",
    relatedTools: ["one-rep-max-calculator"],
    relatedServices: ["gym-training", "athletic-training"],
    relatedPosts: [],
    tables: [
      ageTable("byAge", "x BW", true, {
        u12: [0.5, 0.7, 0.9, 1.1],
        u14: [0.7, 1.0, 1.2, 1.4],
        u16: [1.0, 1.3, 1.6, 1.8],
        u18: [1.2, 1.5, 1.8, 2.1],
        senior: [1.3, 1.6, 1.9, 2.2],
      }),
    ],
  },
  {
    slug: "bench-press-standards",
    category: "strength",
    icon: "💪",
    relatedTools: ["one-rep-max-calculator"],
    relatedServices: ["gym-training", "full-body-weight"],
    relatedPosts: [],
    tables: [
      ageTable("byAge", "x BW", true, {
        u12: [0.35, 0.5, 0.65, 0.8],
        u14: [0.5, 0.7, 0.85, 1.0],
        u16: [0.7, 0.9, 1.1, 1.25],
        u18: [0.85, 1.05, 1.25, 1.45],
        senior: [0.9, 1.1, 1.3, 1.5],
      }),
    ],
  },
  {
    slug: "body-fat-standards",
    category: "body",
    icon: "⚖️",
    relatedTools: ["body-fat-calculator", "bmi-calculator"],
    relatedServices: ["fat-analysis", "nutrition"],
    relatedPosts: ["nutrition-for-endurance"],
    tables: [
      ageTable("byAge", "%", false, {
        u12: [20, 17, 15, 13],
        u14: [18, 15, 13, 11],
        u16: [16, 14, 12, 10],
        u18: [15, 13, 11, 9],
        senior: [15, 13, 11, 8],
      }),
    ],
  },
];

export const benchmarksByCategory = (c: BenchmarkCategory) =>
  BENCHMARKS.filter((b) => b.category === c);

export const getBenchmark = (slug: string) => BENCHMARKS.find((b) => b.slug === slug);

/** Benchmarks relevant to a given service page slug. */
export const benchmarksForService = (serviceSlug: string) =>
  BENCHMARKS.filter((b) => b.relatedServices.includes(serviceSlug));

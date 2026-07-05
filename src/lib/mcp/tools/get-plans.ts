import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";

const CATEGORIES: Record<string, string> = {
  fitness_enthusiast:
    "Periodized monthly plans (Training, Nutrition, Psychology) in packs of 1/2/3, over 1/3/6/12 months. Monthly check-ins and bi-monthly reviews included.",
  elite_athlete:
    "Two-tier system for competitive athletes. Upfront discounts of 10/15/20% for 3/6/12 month commitments.",
  football_training:
    "45-minute sessions, exactly 1/week. Tiers: Solo, Dual, Trio, Striker Pro, Premium.",
  team_training:
    "Custom-quote only via the team request form. No fixed pricing.",
};

export default defineTool({
  name: "get_plan_category",
  title: "Get plan category details",
  description: "Return details for a Valorform plan category.",
  inputSchema: {
    category: z
      .enum(["fitness_enthusiast", "elite_athlete", "football_training", "team_training"])
      .describe("Plan category."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ category }) => ({
    content: [{ type: "text", text: CATEGORIES[category] }],
    structuredContent: { category, description: CATEGORIES[category] },
  }),
});

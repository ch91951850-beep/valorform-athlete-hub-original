import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";

const SERVICES = [
  { name: "Evaluation", price_gbp: 20, description: "Baseline performance evaluation." },
  { name: "Fat Analysis", price_gbp: 0, description: "Complimentary body-fat analysis." },
  { name: "Football Training", price_gbp: 35, description: "45-minute football sessions, once per week." },
  { name: "Full Body Weight", price_gbp: null, description: "Full-body strength training." },
  { name: "Gym Training", price_gbp: null, description: "Structured gym training programs." },
  { name: "Lactate Test", price_gbp: 100, description: "Blood-lactate threshold test." },
  { name: "Nutrition", price_gbp: null, description: "Personalized nutrition guidance." },
  { name: "Performance Diagnostic", price_gbp: null, description: "Comprehensive performance diagnostics." },
  { name: "Psychology", price_gbp: null, description: "Sport psychology coaching." },
  { name: "VO2 Max Test", price_gbp: 100, description: "Maximum oxygen uptake test. Combo with Lactate: £150." },
];

export default defineTool({
  name: "list_services",
  title: "List Valorform services",
  description: "Return the full catalog of Valorform performance services with prices in GBP.",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: () => ({
    content: [{ type: "text", text: JSON.stringify(SERVICES, null, 2) }],
    structuredContent: { services: SERVICES },
  }),
});

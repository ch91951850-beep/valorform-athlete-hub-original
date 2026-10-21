import { defineMcp } from "@lovable.dev/mcp-js";
import listServices from "./tools/list-services";
import getPlanCategory from "./tools/get-plans";
import getContactInfo from "./tools/get-contact-info";

export default defineMcp({
  name: "valorform-mcp",
  title: "Valorform MCP",
  version: "0.1.0",
  instructions:
    "Public tools for Valorform — performance training and diagnostics. Use `list_services` for the service catalog, `get_plan_category` for plan details, and `get_contact_info` for contact channels.",
  tools: [listServices, getPlanCategory, getContactInfo],
});

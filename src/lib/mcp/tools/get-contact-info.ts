import { defineTool } from "@lovable.dev/mcp-js";

export default defineTool({
  name: "get_contact_info",
  title: "Get Valorform contact info",
  description: "Return Valorform's public contact information and key URLs.",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: () => {
    const info = {
      support_email: "inquiry@valorform.com",
      website: "https://valorform.com",
      contact_form: "https://valorform.com/#contact",
      languages: ["en", "de", "nl", "pl"],
      currencies: ["GBP", "EUR", "PLN", "USD"],
    };
    return {
      content: [{ type: "text", text: JSON.stringify(info, null, 2) }],
      structuredContent: info,
    };
  },
});

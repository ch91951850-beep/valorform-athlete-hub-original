import { afterEach, describe, expect, it, vi } from "vitest";
import { render, waitFor } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter } from "react-router-dom";
import { SEO } from "@/components/SEO";

describe("SEO JSON-LD and Trusted Types", () => {
  afterEach(() => {
    document.head.querySelector("#json-ld-schema")?.remove();
    vi.restoreAllMocks();
  });

  it("injects JSON-LD without using the innerHTML sink", async () => {
    const innerHTMLSetter = vi.spyOn(Element.prototype, "innerHTML", "set");
    // Firefox also treats assigning text to a <script> as a blocked sink.
    const textSetter = vi.spyOn(Node.prototype, "textContent", "set");
    const jsonLd = { "@context": "https://schema.org", "@type": "WebSite", name: "Valorform" };

    render(
      <HelmetProvider>
        <MemoryRouter>
          <SEO title="Home" description="Home page" jsonLd={jsonLd} />
        </MemoryRouter>
      </HelmetProvider>,
    );

    await waitFor(() => {
      const script = document.head.querySelector("#json-ld-schema");
      expect(script?.textContent).toBe(JSON.stringify(jsonLd));
    });
    expect(innerHTMLSetter).not.toHaveBeenCalled();
    const scriptTextWrites = textSetter.mock.instances.filter((node) => node instanceof HTMLScriptElement);
    expect(scriptTextWrites).toHaveLength(0);
  });
});

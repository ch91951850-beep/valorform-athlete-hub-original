import { describe, expect, it } from "vitest";
import { fitDescription, fitTitle } from "@/lib/seoText";

describe("search result lengths", () => {
  it("keeps titles that fit unchanged", () => {
    expect(fitTitle("Lactate Test Munich — €129 | Valorform")).toBe("Lactate Test Munich — €129 | Valorform");
  });

  it("drops the brand suffix before cutting a long title", () => {
    const out = fitTitle("Kalkulator kalorii i makroskładników dla sportowców | Valorform");
    expect(out).toBe("Kalkulator kalorii i makroskładników dla sportowców");
    expect(out.length).toBeLessThanOrEqual(60);
  });

  it("never returns a title over 60 characters", () => {
    const out = fitTitle("Żywienie w sportach wytrzymałościowych: węglowodany, białko i timing dla każdego");
    expect(out.length).toBeLessThanOrEqual(60);
    expect(out.endsWith("…")).toBe(true);
  });

  it("keeps whole sentences in a long description and stays within 155 characters", () => {
    const long = "Compare training plans for football, athletic and fitness coaching in Munich. Prices are shown in your currency. Every plan includes regular check-ins with your coach and a review.";
    const out = fitDescription(long);
    expect(out.length).toBeLessThanOrEqual(155);
    expect(out).toBe("Compare training plans for football, athletic and fitness coaching in Munich. Prices are shown in your currency.");
  });

  it("cuts a single long sentence at a word", () => {
    const out = fitDescription("word ".repeat(60));
    expect(out.length).toBeLessThanOrEqual(155);
    expect(out.endsWith("…")).toBe(true);
  });
});

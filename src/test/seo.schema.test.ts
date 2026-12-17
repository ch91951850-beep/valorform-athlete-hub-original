import { describe, expect, it } from "vitest";
import html from "../../index.html?raw";
import androidHtml from "../../android/index.html?raw";

interface SchemaNode {
  "@id"?: string;
  "@type"?: string | string[];
  "@graph"?: SchemaNode[];
  founder?: { "@id"?: string };
  provider?: { "@id"?: string };
  worksFor?: { "@id"?: string };
}

describe.each([
  ["web", html],
  ["android", androidHtml],
])("%s homepage structured data", (_platform, source) => {
  it("links the trainer and personal training service to the business entity", () => {
    const schemas = [...source.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
      .map(([, json]) => JSON.parse(json ?? "null") as SchemaNode | SchemaNode[])
      .flatMap((schema) => (Array.isArray(schema) ? schema : [schema]))
      .flatMap((schema) => schema["@graph"] ?? [schema]);

    const business = schemas.find((schema) => schema["@id"] === "https://valorform.com/#business");
    const trainer = schemas.find((schema) => schema["@id"] === "https://valorform.com/#trainer");
    const service = schemas.find((schema) => schema["@id"] === "https://valorform.com/#personal-training");

    expect(business).toBeDefined();
    expect(trainer).toBeDefined();
    expect(service).toBeDefined();
    expect(business?.["@type"]).toBe("LocalBusiness");
    expect(schemas.filter((schema) => schema["@type"] === "LocalBusiness")).toHaveLength(1);
    expect(business?.founder?.["@id"]).toBe(trainer?.["@id"]);
    expect(trainer?.worksFor?.["@id"]).toBe(business?.["@id"]);
    expect(service?.provider?.["@id"]).toBe(business?.["@id"]);
    expect(business).not.toHaveProperty("areaServed");
    expect(service).not.toHaveProperty("areaServed");
  });
});

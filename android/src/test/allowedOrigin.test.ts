import { describe, it, expect } from "vitest";
import { resolveAllowedOrigin } from "../../supabase/functions/_shared/allowed-origin";

describe("checkout / billing redirect origin", () => {
  it("accepts the live site and this project's own preview hosts", () => {
    for (const o of [
      "https://valorform.com",
      "https://www.valorform.com",
      "https://valorform-athlete-hub.lovable.app",
      "https://id-preview--0d050adf-3df2-48ce-9517-90d1204fb5fd.lovable.app",
      "https://0d050adf-3df2-48ce-9517-90d1204fb5fd.lovableproject.com",
    ]) {
      expect(resolveAllowedOrigin(o)).toBe(o);
    }
  });

  it("rejects look-alike and third-party origins", () => {
    for (const o of [
      "https://evil.com/.lovable.app",
      "https://evil.lovable.app",
      "https://someone-else.lovableproject.com",
      "https://valorform.com.evil.com",
      "https://valorform.com@evil.com",
      "http://valorform.com",
      "https://valorform-athlete-hub.lovable.app.evil.com",
      "not a url",
      "",
    ]) {
      expect(resolveAllowedOrigin(o)).toBeNull();
    }
    expect(resolveAllowedOrigin(null)).toBeNull();
  });
});

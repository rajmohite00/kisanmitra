import { describe, expect, it } from "vitest";
import { BRAND } from "@frontend/lib/config/brand";

describe("BRAND configuration", () => {
  it("uses KisanMitra as the canonical project name", () => {
    expect(BRAND.name).toBe("KisanMitra");
  });

  it("includes required Indian platform locales", () => {
    expect(BRAND.supportedLocales).toEqual(["en", "hi", "mr"]);
  });

  it("defines approved agricultural color tokens", () => {
    expect(BRAND.colors.primary).toBe("#245C39");
    expect(BRAND.colors.background).toBe("#F8F5EC");
    expect(BRAND.colors.accent).toBe("#E9B44C");
    expect(BRAND.colors.text).toBe("#182922");
    expect(BRAND.colors.surface).toBe("#FFFFFF");
  });
});

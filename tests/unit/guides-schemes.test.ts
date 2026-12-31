import { describe, expect, it } from "vitest";
import { CROP_GUIDES, getCropGuideBySlug } from "@backend/data/guides-catalog";
import { GOVERNMENT_SCHEMES } from "@backend/data/schemes-catalog";

describe("Farming guides and schemes catalogs", () => {
  it("contains reviewed guides for all 12 crops with HTTPS sources", () => {
    expect(CROP_GUIDES.map((g) => g.slug).sort()).toEqual([
      "banana",
      "brinjal",
      "chilli",
      "cotton",
      "grapes",
      "onion",
      "potato",
      "rice",
      "soybean",
      "sugarcane",
      "tomato",
      "wheat",
    ]);

    for (const guide of CROP_GUIDES) {
      expect(guide.sourceUrl.startsWith("https://")).toBe(true);
      expect(guide.name.en.length).toBeGreaterThan(0);
      expect(guide.name.hi.length).toBeGreaterThan(0);
      expect(guide.name.mr.length).toBeGreaterThan(0);
      expect(guide.stages.length).toBeGreaterThan(0);
    }

    expect(getCropGuideBySlug("onion")?.sourceName).toContain("ICAR");
  });

  it("contains official government scheme summaries with .gov.in URLs", () => {
    expect(GOVERNMENT_SCHEMES.length).toBeGreaterThanOrEqual(3);
    for (const scheme of GOVERNMENT_SCHEMES) {
      expect(scheme.officialUrl.startsWith("https://")).toBe(true);
      expect(scheme.officialUrl).toContain(".gov.in");
      expect(scheme.title.en.length).toBeGreaterThan(0);
      expect(scheme.title.hi.length).toBeGreaterThan(0);
      expect(scheme.title.mr.length).toBeGreaterThan(0);
    }
  });
});

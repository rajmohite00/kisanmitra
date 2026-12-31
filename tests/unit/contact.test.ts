import { describe, expect, it } from "vitest";
import { mobileNumber, listingId } from "@backend/domain/contact";
import { createListingSchema } from "@backend/validation/listing";
import { getDictionary } from "@frontend/i18n/dictionary";
import { DEMO_LISTINGS } from "@backend/data/demo-listings";
import { filterAndPaginateListings } from "@backend/features/marketplace/repository";

describe("direct farmer contact", () => {
  it("normalizes Indian numbers including Devanagari digits", () => {
    expect(mobileNumber("+91 ९८७६५-४३२१०")).toBe("9876543210");
    for (const phone of [
      "",
      "1234567890",
      "+1 9876543210",
      "9876543210ext",
      "987654321",
    ]) {
      expect(mobileNumber(phone)).toBeNull();
    }
  });
  it("requires both consent and a mobile number", () => {
    const crop = {
      cropSlug: "onion",
      quantity: 100,
      pricePerUnit: 30,
      state: "Maharashtra",
      district: "Pune",
    };
    expect(
      createListingSchema.safeParse({ ...crop, contactConsent: true }).success,
    ).toBe(false);
    expect(
      createListingSchema.safeParse({
        ...crop,
        phone: "9876543210",
        contactConsent: false,
      }).success,
    ).toBe(false);
  });
  it("rejects demo listings and arbitrary login return URLs", () => {
    expect(listingId("demo-onion-nashik-01")).toBe(false);
    expect(listingId("https://example.org")).toBe(false);
    expect(listingId("12345678-1234-1234-1234-123456789abc")).toBe(true);
  });
  it("filters lots by weight before pagination", () => {
    const result = filterAndPaginateListings(
      DEMO_LISTINGS,
      { minKg: 1000, pageSize: 1 },
      "demo",
    );
    expect(result.total).toBe(
      DEMO_LISTINGS.filter((l) => l.quantityKg >= 1000).length,
    );
    expect(result.items[0]?.quantityKg).toBeGreaterThanOrEqual(1000);
  });
  for (const locale of ["en", "hi", "mr"] as const) {
    it("provides contact and inbox copy in " + locale, () => {
      const d = getDictionary(locale);
      expect(d.sell.consentLabel).toContain("WhatsApp");
      for (const value of Object.values(d.contact)) {
        expect(value).toMatch(locale === "en" ? /[a-z]/i : /[\u0900-\u097f]/);
      }
    });
  }
});

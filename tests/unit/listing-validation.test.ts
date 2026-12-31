import { describe, expect, it } from "vitest";
import {
  canTransitionListingStatus,
  createListingSchema,
  priceToPerKg,
  quantityToKg,
  validateListingImageFile,
} from "@backend/validation/listing";

describe("listing validation and unit normalization", () => {
  it("converts quintal quantities and prices accurately to kg", () => {
    expect(quantityToKg(5, "quintal")).toBe(500);
    expect(quantityToKg(120, "kg")).toBe(120);
    expect(priceToPerKg(2500, "quintal")).toBe(25);
    expect(priceToPerKg(32, "kg")).toBe(32);
  });

  it("accepts a valid crop listing", () => {
    const result = createListingSchema.safeParse({
      cropSlug: "onion",
      variety: "Nashik Red",
      grade: "a",
      quantity: "10",
      unit: "quintal",
      pricePerUnit: "2600",
      harvestDate: "2026-12-28",
      state: "Maharashtra",
      district: "Nashik",
      description: "Clean dry onion lot.",
      phone: "9876543210",
      contactConsent: true,
    });
    expect(result.success).toBe(true);
  });

  it("rejects negative quantity, zero price, or missing crop", () => {
    expect(
      createListingSchema.safeParse({
        cropSlug: "other",
        customCropName: "",
        grade: "a",
        quantity: -5,
        unit: "kg",
        pricePerUnit: 0,
        state: "Maharashtra",
        district: "Pune",
      }).success,
    ).toBe(false);
  });

  it("enforces valid listing status transitions", () => {
    expect(canTransitionListingStatus("active", "paused")).toBe(true);
    expect(canTransitionListingStatus("paused", "active")).toBe(true);
    expect(canTransitionListingStatus("active", "sold")).toBe(true);
    expect(canTransitionListingStatus("sold", "active")).toBe(false);
    expect(canTransitionListingStatus("archived", "active")).toBe(false);
  });

  it("validates allowed crop photo types and 5 MB limit", () => {
    expect(validateListingImageFile({ type: "image/jpeg", size: 500_000 }).ok).toBe(true);
    expect(validateListingImageFile({ type: "image/webp", size: 1_000_000 }).ok).toBe(true);
    expect(validateListingImageFile({ type: "image/gif", size: 100_000 }).ok).toBe(false);
    expect(validateListingImageFile({ type: "application/pdf", size: 100_000 }).ok).toBe(false);
    expect(validateListingImageFile({ type: "image/png", size: 6 * 1024 * 1024 }).ok).toBe(false);
  });
});

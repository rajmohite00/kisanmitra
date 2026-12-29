import { describe, expect, it } from "vitest";
import {
  canActorTransitionOffer,
  createBuyerDemandSchema,
  createOfferSchema,
  createReportSchema,
} from "@backend/validation/offers";

describe("offers, demand, and reports validation", () => {
  it("validates offer inputs properly", () => {
    expect(
      createOfferSchema.safeParse({
        listingId: "demo-onion-nashik-01",
        quantity: 200,
        unit: "kg",
        pricePerUnit: 25,
        pickupOption: "buyer_pickup",
        message: "Can pick up tomorrow morning.",
      }).success,
    ).toBe(true);

    expect(
      createOfferSchema.safeParse({
        listingId: "",
        quantity: -10,
        unit: "kg",
        pricePerUnit: 0,
      }).success,
    ).toBe(false);
  });

  it("enforces actor-based offer status transitions", () => {
    expect(canActorTransitionOffer("pending", "cancelled", "buyer")).toBe(true);
    expect(canActorTransitionOffer("pending", "accepted", "buyer")).toBe(false);
    expect(canActorTransitionOffer("pending", "accepted", "seller")).toBe(true);
    expect(canActorTransitionOffer("pending", "declined", "seller")).toBe(true);
    expect(canActorTransitionOffer("accepted", "cancelled", "buyer")).toBe(false);
    expect(canActorTransitionOffer("declined", "accepted", "seller")).toBe(false);
  });

  it("validates buyer demand requests", () => {
    expect(
      createBuyerDemandSchema.safeParse({
        cropSlug: "onion",
        quantity: 10,
        unit: "quintal",
        targetPricePerUnit: "",
        state: "Maharashtra",
        district: "Pune",
      }).success,
    ).toBe(true);

    expect(
      createBuyerDemandSchema.safeParse({
        cropSlug: "other",
        customCropName: "",
        quantity: 5,
        unit: "quintal",
        state: "Maharashtra",
        district: "Pune",
      }).success,
    ).toBe(false);
  });

  it("validates report submissions", () => {
    expect(
      createReportSchema.safeParse({
        targetType: "listing",
        targetId: "abc",
        reason: "Incorrect crop description",
      }).success,
    ).toBe(true);

    expect(
      createReportSchema.safeParse({
        targetType: "listing",
        targetId: "abc",
        reason: "no",
      }).success,
    ).toBe(false);
  });
});

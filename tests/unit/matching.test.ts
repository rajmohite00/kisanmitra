import { describe, expect, it } from "vitest";
import {
  findSmartBuyerMatches,
  scoreListingDemandMatch,
} from "@backend/domain/matching";
import { DEMO_LISTINGS } from "@backend/data/demo-listings";
import { DEMO_BUYER_REQUESTS } from "@backend/data/demo-demand";

describe("Smart Buyer Matching Engine", () => {
  it("never matches different crops", () => {
    const onionListing = DEMO_LISTINGS.find((l) => l.cropSlug === "onion")!;
    const soybeanDemand = DEMO_BUYER_REQUESTS.find((d) => d.cropSlug === "soybean")!;
    expect(scoreListingDemandMatch(onionListing, soybeanDemand)).toBeNull();
  });

  it("scores matching crop higher for closer location and better price", () => {
    const baseListing = DEMO_LISTINGS.find((l) => l.cropSlug === "onion")!;
    const sameDistrictDemand = {
      ...DEMO_BUYER_REQUESTS[0]!,
      state: baseListing.state,
      district: baseListing.district,
      targetPricePerKg: baseListing.pricePerKg + 2,
    };
    const farStateDemand = {
      ...DEMO_BUYER_REQUESTS[0]!,
      state: "Punjab",
      district: "Ludhiana",
      targetPricePerKg: baseListing.pricePerKg - 10,
    };

    const near = scoreListingDemandMatch(baseListing, sameDistrictDemand)!;
    const far = scoreListingDemandMatch(baseListing, farStateDemand)!;
    expect(near.score).toBeGreaterThan(far.score);
    expect(near.tier).toBe("high");
    expect(near.reasons).toContain("same_district");
    expect(near.reasons).toContain("price_within_target");
  });

  it("handles open-to-quotes demand neutrally", () => {
    const wheatListing = DEMO_LISTINGS.find((l) => l.cropSlug === "wheat")!;
    const wheatDemand = DEMO_BUYER_REQUESTS.find((d) => d.cropSlug === "wheat")!;
    const match = scoreListingDemandMatch(wheatListing, wheatDemand)!;
    expect(match).not.toBeNull();
    expect(match.reasons).toContain("open_to_quotes");
    expect(match.priceDeltaPct).toBeNull();
  });

  it("returns matches sorted descending with bounded scores", () => {
    const matches = findSmartBuyerMatches(DEMO_LISTINGS, DEMO_BUYER_REQUESTS);
    expect(matches.length).toBeGreaterThan(0);
    for (let i = 0; i < matches.length; i++) {
      expect(matches[i]!.score).toBeGreaterThanOrEqual(0);
      expect(matches[i]!.score).toBeLessThanOrEqual(100);
      if (i > 0) {
        expect(matches[i - 1]!.score).toBeGreaterThanOrEqual(matches[i]!.score);
      }
    }
  });
});

import type { PublicListing } from "@backend/domain/marketplace";
import type { BuyerDemandRequest } from "@backend/domain/offers";

export type MatchTier = "high" | "medium" | "low";

export type MatchReasonKey =
  | "crop_match"
  | "same_district"
  | "same_state"
  | "different_state"
  | "full_quantity"
  | "partial_quantity"
  | "price_within_target"
  | "price_near_target"
  | "open_to_quotes";

export interface ListingBuyerMatch {
  id: string;
  listing: PublicListing;
  demand: BuyerDemandRequest;
  score: number;
  tier: MatchTier;
  quantityCoveragePct: number;
  priceDeltaPct: number | null;
  reasons: MatchReasonKey[];
}

function sameCrop(listing: PublicListing, demand: BuyerDemandRequest): boolean {
  if (demand.cropSlug && listing.cropSlug === demand.cropSlug) {
    return true;
  }
  const listingCustom = listing.customCropName?.trim().toLowerCase();
  const demandCustom = demand.customCropName?.trim().toLowerCase();
  if (listingCustom && demandCustom && listingCustom === demandCustom) {
    return true;
  }
  return false;
}

export function scoreListingDemandMatch(
  listing: PublicListing,
  demand: BuyerDemandRequest,
): ListingBuyerMatch | null {
  if (listing.status !== "active" || demand.status !== "open") {
    return null;
  }
  if (!sameCrop(listing, demand)) {
    return null;
  }

  const reasons: MatchReasonKey[] = ["crop_match"];
  let score = 40;

  // Location score (max 25)
  const sameState =
    listing.state.trim().toLowerCase() === demand.state.trim().toLowerCase();
  const sameDistrict =
    sameState &&
    listing.district.trim().toLowerCase() === demand.district.trim().toLowerCase();

  if (sameDistrict) {
    score += 25;
    reasons.push("same_district");
  } else if (sameState) {
    score += 15;
    reasons.push("same_state");
  } else {
    score += 5;
    reasons.push("different_state");
  }

  // Quantity coverage (max 20)
  const coverageRatio =
    demand.quantityKg > 0 ? listing.quantityKg / demand.quantityKg : 0;
  const quantityCoveragePct = Math.min(100, Math.round(coverageRatio * 100));

  if (coverageRatio >= 1) {
    score += 20;
    reasons.push("full_quantity");
  } else if (coverageRatio >= 0.5) {
    score += 13;
    reasons.push("partial_quantity");
  } else if (coverageRatio >= 0.25) {
    score += 7;
    reasons.push("partial_quantity");
  } else {
    score += 3;
    reasons.push("partial_quantity");
  }

  // Price fit (max 15)
  let priceDeltaPct: number | null = null;
  if (demand.targetPricePerKg === null || demand.targetPricePerKg <= 0) {
    score += 10;
    reasons.push("open_to_quotes");
  } else {
    const delta =
      ((listing.pricePerKg - demand.targetPricePerKg) / demand.targetPricePerKg) *
      100;
    priceDeltaPct = Math.round(delta * 10) / 10;

    if (delta <= 0) {
      score += 15;
      reasons.push("price_within_target");
    } else if (delta <= 10) {
      score += 10;
      reasons.push("price_near_target");
    } else if (delta <= 20) {
      score += 5;
    }
  }

  const finalScore = Math.max(0, Math.min(100, Math.round(score)));
  const tier: MatchTier =
    finalScore >= 80 ? "high" : finalScore >= 60 ? "medium" : "low";

  return {
    id: `${listing.id}__${demand.id}`,
    listing,
    demand,
    score: finalScore,
    tier,
    quantityCoveragePct,
    priceDeltaPct,
    reasons,
  };
}

export function findSmartBuyerMatches(
  listings: PublicListing[],
  demands: BuyerDemandRequest[],
  options?: { minScore?: number; limit?: number },
): ListingBuyerMatch[] {
  const minScore = options?.minScore ?? 40;
  const limit = options?.limit ?? 20;

  const matches: ListingBuyerMatch[] = [];
  for (const listing of listings) {
    for (const demand of demands) {
      const scored = scoreListingDemandMatch(listing, demand);
      if (scored && scored.score >= minScore) {
        matches.push(scored);
      }
    }
  }

  return matches
    .sort((a, b) => b.score - a.score || b.quantityCoveragePct - a.quantityCoveragePct)
    .slice(0, limit);
}

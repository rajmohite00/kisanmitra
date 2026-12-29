import { describe, expect, it } from "vitest";
import {
  calculateGroupProgress,
  validateStockReservation,
} from "@backend/domain/groups";
import { DEMO_SELLING_GROUPS } from "@backend/data/demo-groups";

describe("Collective Selling Groups", () => {
  it("calculates pooled quantity and progress accurately", () => {
    const onionGroup = DEMO_SELLING_GROUPS[0]!;
    const progress = calculateGroupProgress(onionGroup);
    expect(progress.totalPledgedKg).toBe(2550);
    expect(progress.remainingKg).toBe(450);
    expect(progress.progressPct).toBe(85);
    expect(progress.memberCount).toBe(3);
    expect(progress.isTargetMet).toBe(false);

    const soybeanGroup = DEMO_SELLING_GROUPS[1]!;
    expect(calculateGroupProgress(soybeanGroup).isTargetMet).toBe(true);
    expect(calculateGroupProgress(soybeanGroup).progressPct).toBe(100);
  });

  it("prevents duplicate stock reservations for same group and listing", () => {
    const res = validateStockReservation({
      groupId: "g1",
      listingId: "l1",
      requestedKg: 200,
      availableListingKg: 1000,
      existingReservations: [{ groupId: "g1", listingId: "l1", reservedKg: 300 }],
    });
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.code).toBe("DUPLICATE");
  });

  it("prevents over-allocating beyond available listing stock", () => {
    const res = validateStockReservation({
      groupId: "g2",
      listingId: "l1",
      requestedKg: 600,
      availableListingKg: 1000,
      existingReservations: [{ groupId: "g1", listingId: "l1", reservedKg: 500 }],
    });
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.code).toBe("EXCEEDS_STOCK");
  });

  it("allows valid non-duplicate stock reservation within limit", () => {
    const res = validateStockReservation({
      groupId: "g2",
      listingId: "l1",
      requestedKg: 400,
      availableListingKg: 1000,
      existingReservations: [{ groupId: "g1", listingId: "l1", reservedKg: 500 }],
    });
    expect(res.ok).toBe(true);
  });
});

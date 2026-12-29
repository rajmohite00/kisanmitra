import { describe, expect, it } from "vitest";
import { calculateGroupRevenueDistribution } from "@backend/domain/revenue";
import { roundMoney } from "@backend/domain/marketplace";

describe("Group Revenue Distribution", () => {
  it("reconciles rounding so member net payouts sum exactly to net total", () => {
    const result = calculateGroupRevenueDistribution({
      members: [
        { memberId: "1", farmerName: "A", pledgedKg: 100, grade: "a" },
        { memberId: "2", farmerName: "B", pledgedKg: 100, grade: "a" },
        { memberId: "3", farmerName: "C", pledgedKg: 100, grade: "a" },
      ],
      salePricePerKg: 25,
      sharedCostsInr: 1000,
    });

    expect(result.grossTotalInr).toBe(7500);
    expect(result.netTotalInr).toBe(6500);
    const sum = roundMoney(
      result.payouts.reduce((acc, p) => acc + p.netShareInr, 0),
    );
    expect(sum).toBe(result.netTotalInr);
  });

  it("handles proportional unequal shares accurately", () => {
    const result = calculateGroupRevenueDistribution({
      members: [
        { memberId: "1", farmerName: "A", pledgedKg: 750, grade: "a" },
        { memberId: "2", farmerName: "B", pledgedKg: 250, grade: "b" },
      ],
      salePricePerKg: 40,
      sharedCostsInr: 2000,
    });

    expect(result.payouts[0]!.sharePct).toBe(75);
    expect(result.payouts[0]!.netShareInr).toBe(28500);
    expect(result.payouts[1]!.sharePct).toBe(25);
    expect(result.payouts[1]!.netShareInr).toBe(9500);
  });

  it("clamps net total to zero when shared costs exceed gross revenue", () => {
    const result = calculateGroupRevenueDistribution({
      members: [{ memberId: "1", farmerName: "A", pledgedKg: 50, grade: "a" }],
      salePricePerKg: 10,
      sharedCostsInr: 900,
    });

    expect(result.grossTotalInr).toBe(500);
    expect(result.netTotalInr).toBe(0);
    expect(result.payouts[0]!.netShareInr).toBe(0);
  });

  it("returns empty payouts for empty group", () => {
    const result = calculateGroupRevenueDistribution({
      members: [],
      salePricePerKg: 20,
      sharedCostsInr: 100,
    });
    expect(result.totalKg).toBe(0);
    expect(result.payouts).toEqual([]);
  });
});

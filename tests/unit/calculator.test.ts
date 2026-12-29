import { describe, expect, it } from "vitest";
import {
  calculateSellingScenario,
  compareSellingScenarios,
} from "@backend/domain/calculator";

describe("Smart Selling Calculator", () => {
  it("calculates gross revenue, commission, total costs, and net profit", () => {
    const res = calculateSellingScenario({
      id: "mandi",
      label: "Local Mandi",
      quantityQuintal: 10,
      pricePerQuintal: 2600,
      transportCost: 1200,
      loadingCost: 300,
      commissionPct: 2,
      otherCost: 200,
    });

    expect(res.grossRevenue).toBe(26000);
    expect(res.commissionAmount).toBe(520);
    expect(res.totalCosts).toBe(2220);
    expect(res.netProfit).toBe(23780);
    expect(res.effectivePerQuintal).toBe(2378);
    expect(res.effectivePerKg).toBe(23.78);
  });

  it("picks the true highest net profit option (not just highest headline price)", () => {
    const comparison = compareSellingScenarios([
      {
        id: "direct",
        label: "Direct",
        quantityQuintal: 10,
        pricePerQuintal: 2500,
        transportCost: 0,
        loadingCost: 0,
        commissionPct: 0,
        otherCost: 0,
      },
      {
        id: "far-mandi",
        label: "Distant Mandi",
        quantityQuintal: 10,
        pricePerQuintal: 2700,
        transportCost: 2500,
        loadingCost: 500,
        commissionPct: 3,
        otherCost: 300,
      },
    ]);

    expect(comparison.bestOptionId).toBe("direct");
    expect(comparison.extraGainVsSecond).toBe(2110);
  });
});

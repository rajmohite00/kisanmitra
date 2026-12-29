import { describe, expect, it } from "vitest";
import {
  compareAskingWithMandi,
  computePriorObservedChange,
  validateMandiObservation,
} from "@backend/domain/mandi";
import { DEMO_MANDI_OBSERVATIONS } from "@backend/data/demo-mandi";

describe("Mandi rates domain", () => {
  it("rejects impossible price ranges and invalid dates", () => {
    expect(
      validateMandiObservation({
        minPricePerQuintal: 2500,
        modalPricePerQuintal: 2200,
        maxPricePerQuintal: 2800,
        sourceDate: "2026-12-28",
      }).ok,
    ).toBe(false);

    expect(
      validateMandiObservation({
        minPricePerQuintal: 2000,
        modalPricePerQuintal: 2400,
        maxPricePerQuintal: 2800,
        sourceDate: "28-12-2026",
      }).ok,
    ).toBe(false);

    expect(
      validateMandiObservation({
        minPricePerQuintal: 2000,
        modalPricePerQuintal: 2400,
        maxPricePerQuintal: 2800,
        sourceDate: "2026-12-28",
      }).ok,
    ).toBe(true);
  });

  it("compares asking rate per kg against mandi modal rate per quintal", () => {
    const onionRef = DEMO_MANDI_OBSERVATIONS[0]!; // modal = 2300/qtl
    expect(compareAskingWithMandi(23, onionRef).status).toBe("near");
    expect(compareAskingWithMandi(20, onionRef).status).toBe("below");
    expect(compareAskingWithMandi(28, onionRef).status).toBe("above");
    expect(compareAskingWithMandi(25, null).status).toBe("no_data");
  });

  it("distinguishes consecutive vs non-consecutive prior observations", () => {
    const onion = DEMO_MANDI_OBSERVATIONS.filter((o) => o.cropSlug === "onion");
    const change = computePriorObservedChange(onion)!;
    expect(change.diff).toBe(80);
    expect(change.isConsecutiveDay).toBe(false);
    expect(change.priorDate).toBe("2026-12-26");
  });
});

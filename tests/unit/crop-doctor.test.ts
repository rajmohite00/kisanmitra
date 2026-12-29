import { describe, expect, it } from "vitest";
import {
  buildPreliminaryObservation,
  SYMPTOM_KEYS,
} from "@backend/features/doctor/symptoms";

describe("Crop Doctor preliminary observation helper", () => {
  it("never claims a confirmed diagnosis or prescribes chemicals", () => {
    const res = buildPreliminaryObservation({
      cropSlug: "onion",
      symptoms: SYMPTOM_KEYS,
      locale: "en",
    });

    expect(res.mode).toBe("symptom_checklist_fallback");
    expect(res.uncertaintyNote.toLowerCase()).toContain("not a confirmed diagnosis");
    expect(res.observedTraits.length).toBe(SYMPTOM_KEYS.length);
    const joined = res.safeNextSteps.join(" ").toLowerCase();
    expect(joined).not.toContain("ml/litre");
    expect(joined).not.toContain("spray pesticide");
  });

  it("links back to the selected crop guide", () => {
    const res = buildPreliminaryObservation({
      cropSlug: "tomato",
      symptoms: ["leaf_curl"],
      locale: "mr",
    });
    expect(res.guideHref).toBe("/guide/tomato");
    expect(res.observedTraits[0]).toBeTruthy();
  });
});

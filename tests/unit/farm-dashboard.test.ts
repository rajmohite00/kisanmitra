import { describe, expect, it } from "vitest";
import {
  homePrices,
  indiaDay,
  stagesFor,
  readChecks,
} from "@backend/domain/farm";
import { CROP_GUIDES } from "@backend/data/guides-catalog";
import { DEMO_MANDI_OBSERVATIONS as feed } from "@backend/data/demo-mandi";
import { mandiSeriesKey } from "@backend/domain/mandi";

describe("farm dashboard", () => {
  it("uses the same checklist ids across languages", () => {
    for (const guide of CROP_GUIDES) {
      const keys = (lang: "en" | "hi" | "mr") =>
        stagesFor(guide, lang).flatMap((stage) =>
          stage.tasks.map((task) => task.id),
        );
      expect(keys("mr")).toEqual(keys("hi"));
      expect(keys("hi")).toEqual(keys("en"));
      expect(
        Object.keys(
          readChecks(Object.fromEntries(keys("en").map((key) => [key, true]))),
        ),
      ).toEqual(keys("en"));
    }
  });
  it("discards malformed saved data", () => {
    expect(readChecks([true])).toEqual({});
    expect(
      readChecks({ unknown: true, "sow-0": false, "soil-2": true }),
    ).toEqual({ "soil-2": true });
  });
  it("turns the calendar at Indian midnight", () => {
    expect(indiaDay(new Date("2026-12-31T18:29Z"))).toBe("2026-12-31");
    expect(indiaDay(new Date("2026-12-31T18:30Z"))).toBe("2027-01-01");
  });
  it("prioritizes district matches without relabeling other markets", () => {
    expect(homePrices(feed, [], "Pune")[0]?.now.market).toBe("Pune Gultekdi");
    expect(homePrices(feed, [], "Latur")).toHaveLength(4);
    expect(homePrices([], [], "")).toEqual([]);
  });
  it("keeps a saved variety ahead of another and compares only matching observations", () => {
    const saved = { ...feed[0]!, variety: "Local" };
    const key = mandiSeriesKey(saved);
    const first = homePrices([...feed, saved], [key], "Pune")[0]!;
    expect(first.key).toBe(key);
    expect(first.previous).toBeUndefined();
    expect(homePrices(feed, [key], "").some((r) => r.key === key)).toBe(false);
  });
});

import { describe, expect, it } from "vitest";
import {
  retrieveRelevantKnowledge,
  routeFarmingQuery,
} from "@backend/features/assistant/rag";

describe("Farming RAG router and retriever", () => {
  it("routes scheme, rate, and crop guide questions accurately in en/hi/mr", () => {
    expect(routeFarmingQuery("Tell me about PM-KISAN scheme")).toBe("schemes");
    expect(routeFarmingQuery("पीएम फसल बीमा योजना")).toBe("schemes");
    expect(routeFarmingQuery("Nashik mandi rate today")).toBe("rates");
    expect(routeFarmingQuery("कांदा शेती माहिती")).toBe("guides");
    expect(routeFarmingQuery("hello there")).toBe("general");
  });

  it("retrieves verified crop guide citations and video search suggestion", () => {
    const res = retrieveRelevantKnowledge("how to cure onion after harvest", "en");
    expect(res.route).toBe("guides");
    expect(res.confidence).toBe("high");
    expect(res.citations[0]?.href).toBe("/guide/onion");
    expect(res.suggestedVideoSearch?.url).toContain("youtube.com/results");
  });

  it("reports low confidence honestly when no local source matches", () => {
    const res = retrieveRelevantKnowledge("quantum physics spacecraft", "en");
    expect(res.route).toBe("general");
    expect(res.confidence).toBe("low");
    expect(res.citations.length).toBe(0);
  });
});

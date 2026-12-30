import { describe, it, expect, vi, afterEach } from "vitest";
import { retrieveRelevantKnowledge } from "@backend/features/assistant/rag";
import { generateFarmingAssistantReply } from "@backend/providers/ai-chat";
import { parseVoiceNavCommand } from "@frontend/features/voice/voice-nav";
import { mandiHistory, mandiSeriesKey } from "@backend/domain/mandi";
import { DEMO_MANDI_OBSERVATIONS } from "@backend/data/demo-mandi";
import { fetchOpenMeteoForecast } from "@backend/providers/weather";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("Farmer journeys", () => {
  it("keeps the spoken crop when opening rates", () => {
    expect(parseVoiceNavCommand("कांद्याचा भाव काय?", "mr")).toEqual({
      href: "/rates?crop=onion",
      label: "बाजारभाव",
    });
    expect(parseVoiceNavCommand("gehu ka bhaav", "hi")?.href).toBe(
      "/rates?crop=wheat",
    );
    expect(parseVoiceNavCommand("कल बारिश होगी?", "hi")?.label).toBe("मौसम");
    expect(parseVoiceNavCommand("मेरी फसल बेचनी है")?.href).toBe("/sell");
    expect(parseVoiceNavCommand("grain storage")).toBeNull();
  });

  it("distinguishes a price from a rice guide and avoids false scheme matches", () => {
    const result = retrieveRelevantKnowledge(
      "मैं किसान हूँ, प्याज़ का भाव?",
      "hi",
    );
    expect(result.citations.map((c) => c.href)).toEqual(["/rates?crop=onion"]);
    expect(retrieveRelevantKnowledge("price", "en").citations).toHaveLength(1);
    expect(
      retrieveRelevantKnowledge("tomorrow rain?", "en").citations[0]?.href,
    ).toBe("/weather");
  });

  it("selects the right stage for short follow-ups and explicit crop changes", () => {
    const history = ["wheat", "प्याज"];
    expect(
      retrieveRelevantKnowledge("पानी कब दूँ?", "hi", history).citations[0]
        ?.snippet,
    ).toContain("हल्की");
    expect(
      retrieveRelevantKnowledge("कांद्याची काढणी", "mr").citations[0]?.snippet,
    ).toContain("सावलीत");
    expect(
      retrieveRelevantKnowledge("wheat harvest", "en", history).citations[0]
        ?.href,
    ).toBe("/guide/wheat");
    expect(
      retrieveRelevantKnowledge("hello", "en", history).citations,
    ).toHaveLength(0);
  });

  it("falls back to local sources on a provider failure", async () => {
    vi.stubEnv("AI_API_KEY", "test");
    const post = vi.fn(async () => new Response("", { status: 503 }));
    vi.stubGlobal("fetch", post);
    const reply = await generateFarmingAssistantReply({
      locale: "hi",
      question: "पानी कब दें?",
      previousQuestions: ["प्याज"],
    });
    expect(post).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({ body: expect.stringContaining("प्याज") }),
    );
    expect(reply.mode).toBe("rag_fallback");
    expect(reply.answer).toContain("सिंचाई");
  });

  it("separates markets, varieties, demo data and inclusive date ranges", () => {
    const row = DEMO_MANDI_OBSERVATIONS[0]!;
    const records = [
      ...DEMO_MANDI_OBSERVATIONS,
      row,
      { ...row, market: "Other" },
      { ...row, variety: "Other" },
      { ...row, isDemo: false },
    ];
    const key = mandiSeriesKey(row);
    expect(mandiHistory(records, key, 30)).toHaveLength(7);
    expect(mandiHistory(records, key, 7).map((r) => r.sourceDate)).toEqual([
      "2026-12-22",
      "2026-12-24",
      "2026-12-26",
      "2026-12-28",
    ]);
  });

  it("never displays missing forecast values as zero rain", async () => {
    vi.stubGlobal("fetch", async () =>
      Response.json({
        current: {
          temperature_2m: 25,
          relative_humidity_2m: 50,
          wind_speed_10m: 4,
        },
        daily: {
          time: ["2026-12-30"],
          temperature_2m_min: [19],
          temperature_2m_max: [29],
          precipitation_probability_max: [null],
        },
      }),
    );
    expect(
      (
        await fetchOpenMeteoForecast({
          latitude: 19,
          longitude: 73,
          locationName: "Test",
          stateName: null,
        })
      ).ok,
    ).toBe(false);
  });
});

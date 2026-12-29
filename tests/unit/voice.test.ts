import { describe, expect, it } from "vitest";
import { getSpeechLang } from "@frontend/features/voice/voice-config";

describe("Voice assistant locale config", () => {
  it("maps KisanMitra locales to Indian BCP-47 speech codes", () => {
    expect(getSpeechLang("en")).toBe("en-IN");
    expect(getSpeechLang("hi")).toBe("hi-IN");
    expect(getSpeechLang("mr")).toBe("mr-IN");
  });
});

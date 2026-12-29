import { describe, expect, it } from "vitest";
import { parseVoiceNavCommand } from "@frontend/features/voice/voice-nav";

describe("Voice-controlled navigation parser", () => {
  it("routes English, Hindi, Marathi, and Hinglish commands accurately", () => {
    expect(parseVoiceNavCommand("open mandi rates")?.href).toBe("/rates");
    expect(parseVoiceNavCommand("बाज़ार खोलो")?.href).toBe("/market");
    expect(parseVoiceNavCommand("पीक विका")?.href).toBe("/sell");
    expect(parseVoiceNavCommand("show weather forecast")?.href).toBe("/weather");
    expect(parseVoiceNavCommand("open crop doctor")?.href).toBe("/assistant/doctor");
    expect(parseVoiceNavCommand("PMFBY योजना")?.href).toBe("/schemes");
    expect(parseVoiceNavCommand("selling calculator")?.href).toBe("/rates/calculator");
  });

  it("returns null for unknown phrases", () => {
    expect(parseVoiceNavCommand("play loud music")).toBeNull();
    expect(parseVoiceNavCommand("")).toBeNull();
  });
});

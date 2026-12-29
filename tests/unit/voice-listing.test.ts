import { describe, expect, it } from "vitest";
import { parseVoiceListingDraft } from "@frontend/features/voice/voice-listing";

describe("Voice-based crop listing parser", () => {
  it("extracts crop, quantity, unit, and price from English speech", () => {
    const draft = parseVoiceListingDraft("10 quintal onion at 2600 rupees");
    expect(draft).toEqual({
      cropSlug: "onion",
      quantity: 10,
      unit: "quintal",
      pricePerUnit: 2600,
    });
  });

  it("extracts Marathi and Hindi crop listing drafts", () => {
    expect(parseVoiceListingDraft("5 क्विंटल कांदा 2500 रुपये")).toEqual({
      cropSlug: "onion",
      quantity: 5,
      unit: "quintal",
      pricePerUnit: 2500,
    });

    expect(parseVoiceListingDraft("200 किलो टमाटर")).toEqual({
      cropSlug: "tomato",
      quantity: 200,
      unit: "kg",
    });
  });

  it("handles empty or unrecognized speech safely", () => {
    expect(parseVoiceListingDraft("")).toEqual({});
    expect(parseVoiceListingDraft("hello")).toEqual({});
  });
});

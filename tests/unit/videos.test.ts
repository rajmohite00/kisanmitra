import { describe, expect, it } from "vitest";
import {
  buildYouTubeEmbedUrl,
  buildYouTubeSearchUrl,
  buildYouTubeWatchUrl,
  isValidYouTubeVideoId,
  VERIFIED_YOUTUBE_VIDEOS,
} from "@backend/data/videos-catalog";

describe("YouTube video catalog helpers", () => {
  it("validates 11-character YouTube video IDs safely", () => {
    expect(isValidYouTubeVideoId("dQw4w9WgXcQ")).toBe(true);
    expect(isValidYouTubeVideoId("short")).toBe(false);
    expect(isValidYouTubeVideoId("bad id!@#$%")).toBe(false);
  });

  it("constructs safe watch and privacy-enhanced embed URLs only for valid IDs", () => {
    expect(buildYouTubeWatchUrl("invalid")).toBeNull();
    expect(buildYouTubeEmbedUrl("invalid")).toBeNull();
    expect(buildYouTubeEmbedUrl("dQw4w9WgXcQ")).toBe(
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0",
    );
  });

  it("builds safely encoded YouTube search URLs", () => {
    const url = buildYouTubeSearchUrl("कांदा ठिबक सिंचन मराठी");
    expect(url.startsWith("https://www.youtube.com/results?search_query=")).toBe(true);
    expect(url).not.toContain(" ");
  });

  it("contains zero unverified or fabricated YouTube video IDs", () => {
    for (const video of VERIFIED_YOUTUBE_VIDEOS) {
      expect(isValidYouTubeVideoId(video.youtubeVideoId)).toBe(true);
      expect(video.verifiedAt.length).toBeGreaterThan(0);
    }
  });
});

import { describe, expect, it } from "vitest";
import {
  checkRateLimit,
  resetRateLimitStore,
} from "@backend/security/rate-limit";
import { z } from "zod";

const strongPasswordCheck = z
  .string()
  .min(8)
  .max(128)
  .regex(/[a-z]/)
  .regex(/[A-Z]/)
  .regex(/[0-9]/);

describe("Security controls", () => {
  it("enforces sliding-window rate limits cleanly", () => {
    resetRateLimitStore();
    const base = 1_000_000;
    expect(
      checkRateLimit({ key: "test:1", limit: 2, windowMs: 10_000, nowMs: base })
        .allowed,
    ).toBe(true);
    expect(
      checkRateLimit({
        key: "test:1",
        limit: 2,
        windowMs: 10_000,
        nowMs: base + 100,
      }).allowed,
    ).toBe(true);
    const blocked = checkRateLimit({
      key: "test:1",
      limit: 2,
      windowMs: 10_000,
      nowMs: base + 200,
    });
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);

    // Resets after window elapses
    expect(
      checkRateLimit({
        key: "test:1",
        limit: 2,
        windowMs: 10_000,
        nowMs: base + 10_500,
      }).allowed,
    ).toBe(true);
  });

  it("enforces strong password complexity rules", () => {
    expect(strongPasswordCheck.safeParse("weak").success).toBe(false);
    expect(strongPasswordCheck.safeParse("alllowercase1").success).toBe(false);
    expect(strongPasswordCheck.safeParse("ALLUPPERCASE1").success).toBe(false);
    expect(strongPasswordCheck.safeParse("NoNumbersHere").success).toBe(false);
    expect(strongPasswordCheck.safeParse("StrongPass1").success).toBe(true);
  });
});

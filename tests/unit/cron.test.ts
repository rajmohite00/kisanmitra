import { afterEach, describe, expect, it } from "vitest";
import { verifyCronSecret } from "@backend/security/cron";

const originalSecret = process.env.CRON_SECRET;

afterEach(() => {
  if (originalSecret === undefined) {
    delete process.env.CRON_SECRET;
  } else {
    process.env.CRON_SECRET = originalSecret;
  }
});

describe("Vercel CRON_SECRET verification", () => {
  it("fails closed when CRON_SECRET is unset", () => {
    delete process.env.CRON_SECRET;
    const headers = new Headers({ authorization: "Bearer anything" });
    expect(verifyCronSecret(headers)).toBe(false);
  });

  it("rejects missing or invalid bearer tokens", () => {
    process.env.CRON_SECRET = "super-secret-value";
    expect(verifyCronSecret(new Headers())).toBe(false);
    expect(
      verifyCronSecret(new Headers({ authorization: "Bearer wrong-value" })),
    ).toBe(false);
    expect(
      verifyCronSecret(new Headers({ authorization: "Basic super-secret-value" })),
    ).toBe(false);
  });

  it("accepts exact matching bearer token", () => {
    process.env.CRON_SECRET = "super-secret-value";
    expect(
      verifyCronSecret(
        new Headers({ authorization: "Bearer super-secret-value" }),
      ),
    ).toBe(true);
  });
});

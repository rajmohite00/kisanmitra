import { describe, expect, it } from "vitest";
import {
  extractFieldErrors,
  signInSchema,
  signUpSchema,
  updateProfileSchema,
} from "@backend/validation/auth";

describe("auth validation schemas", () => {
  it("accepts valid sign-in input", () => {
    const result = signInSchema.safeParse({
      email: "farmer@example.com",
      password: "secure-password",
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty or invalid sign-in input", () => {
    const result = signInSchema.safeParse({
      email: "bad-email",
      password: "",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const errors = extractFieldErrors(result.error);
      expect(errors.email).toBeTruthy();
      expect(errors.password).toBeTruthy();
    }
  });

  it("validates sign-up password length and locale", () => {
    expect(
      signUpSchema.safeParse({
        displayName: "Ramesh Patil",
        email: "ramesh@example.com",
        password: "short",
        preferredLocale: "mr",
      }).success,
    ).toBe(false);

    expect(
      signUpSchema.safeParse({
        displayName: "Ramesh Patil",
        email: "ramesh@example.com",
        password: "strong-password-123",
        preferredLocale: "mr",
      }).success,
    ).toBe(true);
  });

  it("requires at least one role when updating profile", () => {
    const invalid = updateProfileSchema.safeParse({
      displayName: "Sita Devi",
      preferredLocale: "hi",
      isFarmer: false,
      isBuyer: false,
      state: "Maharashtra",
      district: "Nashik",
    });
    expect(invalid.success).toBe(false);

    const valid = updateProfileSchema.safeParse({
      displayName: "Sita Devi",
      preferredLocale: "hi",
      isFarmer: true,
      isBuyer: false,
      state: "Maharashtra",
      district: "Nashik",
    });
    expect(valid.success).toBe(true);
  });
});

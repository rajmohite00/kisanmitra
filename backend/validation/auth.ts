import { z } from "zod";
import { BRAND } from "@frontend/lib/config/brand";

export const emailSchema = z
  .string()
  .trim()
  .min(1, "Email is required")
  .email("Enter a valid email address")
  .max(254, "Email is too long");

export const signInSchema = z.object({
  email: emailSchema,
  password: z
    .string()
    .min(1, "Password is required")
    .max(128, "Password is too long"),
});

export const signUpSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, "Display name must be at least 2 characters")
    .max(80, "Display name must be 80 characters or fewer"),
  email: emailSchema,
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password is too long"),
  preferredLocale: z.enum(BRAND.supportedLocales).default("en"),
});

export const updateProfileSchema = z
  .object({
    displayName: z
      .string()
      .trim()
      .min(2, "Display name must be at least 2 characters")
      .max(80, "Display name must be 80 characters or fewer"),
    preferredLocale: z.enum(BRAND.supportedLocales),
    isFarmer: z.boolean(),
    isBuyer: z.boolean(),
    state: z.string().trim().max(60, "State name is too long").optional(),
    district: z.string().trim().max(60, "District name is too long").optional(),
  })
  .refine((data) => data.isFarmer || data.isBuyer, {
    message: "Select at least one role (Farmer or Buyer)",
    path: ["isFarmer"],
  });

export type SignInInput = z.infer<typeof signInSchema>;
export type SignUpInput = z.infer<typeof signUpSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

export function extractFieldErrors(error: z.ZodError): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key === "string" && !fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }
  return fieldErrors;
}

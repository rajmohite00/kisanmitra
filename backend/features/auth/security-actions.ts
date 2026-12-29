"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@backend/supabase/server";
import { emailSchema, extractFieldErrors } from "@backend/validation/auth";
import type { ActionResult } from "@backend/domain/types";

export const strongPasswordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(128, "Password is too long")
  .regex(/[a-z]/, "Include at least one lowercase letter")
  .regex(/[A-Z]/, "Include at least one uppercase letter")
  .regex(/[0-9]/, "Include at least one number");

const resetSchema = z.object({
  email: emailSchema,
});

const changePasswordSchema = z
  .object({
    newPassword: strongPasswordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

/**
 * Prevents account enumeration by returning the exact same neutral message
 * regardless of whether the email exists in Supabase Auth.
 */
export async function requestPasswordResetAction(
  formData: FormData,
): Promise<ActionResult<{ message: string }>> {
  const parsed = resetSchema.safeParse({
    email: formData.get("email"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: "Enter a valid email address.",
      fieldErrors: extractFieldErrors(parsed.error),
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      ok: false,
      code: "SUPABASE_NOT_CONFIGURED",
      message:
        "Supabase is not connected yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.",
      retryable: false,
    };
  }

  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/+$/, "") ||
    "http://localhost:3000";

  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${appUrl}/dashboard/settings`,
  });

  return {
    ok: true,
    data: {
      message:
        "If an account exists for that email, a password reset link has been sent.",
    },
  };
}

export async function changePasswordAction(
  formData: FormData,
): Promise<ActionResult<{ message: string }>> {
  const parsed = changePasswordSchema.safeParse({
    newPassword: formData.get("newPassword"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: "Please satisfy all password requirements.",
      fieldErrors: extractFieldErrors(parsed.error),
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      ok: false,
      code: "SUPABASE_NOT_CONFIGURED",
      message: "Supabase is not connected yet.",
      retryable: false,
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      ok: false,
      code: "UNAUTHENTICATED",
      message: "Please sign in to change your password.",
    };
  }

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.newPassword,
  });

  if (error) {
    return {
      ok: false,
      code: "AUTH_ERROR",
      message: error.message,
      retryable: true,
    };
  }

  return {
    ok: true,
    data: { message: "Password updated successfully." },
  };
}

export async function signOutAllDevicesAction(): Promise<ActionResult<null>> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      ok: false,
      code: "SUPABASE_NOT_CONFIGURED",
      message: "Supabase is not connected yet.",
      retryable: false,
    };
  }

  const { error } = await supabase.auth.signOut({ scope: "global" });
  if (error) {
    return {
      ok: false,
      code: "AUTH_ERROR",
      message: error.message,
      retryable: true,
    };
  }

  revalidatePath("/", "layout");
  return { ok: true, data: null };
}

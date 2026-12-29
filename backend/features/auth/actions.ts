"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { createSupabaseServerClient } from "@backend/supabase/server";
import { LOCALE_COOKIE_NAME } from "@frontend/i18n/config";
import type { ActionResult, UserProfile } from "@backend/domain/types";
import {
  extractFieldErrors,
  signInSchema,
  signUpSchema,
  updateProfileSchema,
} from "@backend/validation/auth";

export async function signUpAction(
  formData: FormData,
): Promise<ActionResult<{ emailConfirmationRequired: boolean }>> {
  const parsed = signUpSchema.safeParse({
    displayName: formData.get("displayName"),
    email: formData.get("email"),
    password: formData.get("password"),
    preferredLocale: formData.get("preferredLocale") ?? "en",
  });

  if (!parsed.success) {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: "Please fix the highlighted fields.",
      fieldErrors: extractFieldErrors(parsed.error),
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      ok: false,
      code: "SUPABASE_NOT_CONFIGURED",
      message:
        "Supabase is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.",
      retryable: false,
    };
  }

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        display_name: parsed.data.displayName,
        preferred_locale: parsed.data.preferredLocale,
      },
    },
  });

  if (error) {
    return {
      ok: false,
      code: "AUTH_ERROR",
      message: error.message,
      retryable: true,
    };
  }

  const cookieStore = await cookies();
  cookieStore.set(LOCALE_COOKIE_NAME, parsed.data.preferredLocale, {
    path: "/",
    maxAge: 31536000,
    sameSite: "lax",
  });

  revalidatePath("/", "layout");

  return {
    ok: true,
    data: {
      emailConfirmationRequired: !data.session,
    },
  };
}

export async function signInAction(
  formData: FormData,
): Promise<ActionResult<{ userId: string }>> {
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: "Please fix the highlighted fields.",
      fieldErrors: extractFieldErrors(parsed.error),
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      ok: false,
      code: "SUPABASE_NOT_CONFIGURED",
      message:
        "Supabase is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.",
      retryable: false,
    };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    return {
      ok: false,
      code: "AUTH_ERROR",
      message: error?.message ?? "Invalid email or password.",
      retryable: true,
    };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("preferred_locale")
    .eq("id", data.user.id)
    .maybeSingle<{ preferred_locale: string }>();

  if (profile?.preferred_locale) {
    const cookieStore = await cookies();
    cookieStore.set(LOCALE_COOKIE_NAME, profile.preferred_locale, {
      path: "/",
      maxAge: 31536000,
      sameSite: "lax",
    });
  }

  revalidatePath("/", "layout");

  return {
    ok: true,
    data: { userId: data.user.id },
  };
}

export async function signOutAction(): Promise<ActionResult<null>> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      ok: false,
      code: "SUPABASE_NOT_CONFIGURED",
      message: "Supabase is not configured yet.",
      retryable: false,
    };
  }

  const { error } = await supabase.auth.signOut();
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

export async function updateProfileAction(
  formData: FormData,
): Promise<ActionResult<Pick<UserProfile, "displayName" | "preferredLocale">>> {
  const parsed = updateProfileSchema.safeParse({
    displayName: formData.get("displayName"),
    preferredLocale: formData.get("preferredLocale"),
    isFarmer: formData.get("isFarmer") === "on",
    isBuyer: formData.get("isBuyer") === "on",
    state: (formData.get("state") as string | null) ?? undefined,
    district: (formData.get("district") as string | null) ?? undefined,
  });

  if (!parsed.success) {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: "Please fix the highlighted fields.",
      fieldErrors: extractFieldErrors(parsed.error),
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      ok: false,
      code: "SUPABASE_NOT_CONFIGURED",
      message: "Supabase is not configured yet.",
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
      message: "Please sign in to update your profile.",
      retryable: false,
    };
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      display_name: parsed.data.displayName,
      preferred_locale: parsed.data.preferredLocale,
      is_farmer: parsed.data.isFarmer,
      is_buyer: parsed.data.isBuyer,
      state: parsed.data.state?.trim() || null,
      district: parsed.data.district?.trim() || null,
    })
    .eq("id", user.id);

  if (error) {
    return {
      ok: false,
      code: "DATABASE_ERROR",
      message: error.message,
      retryable: true,
    };
  }

  const cookieStore = await cookies();
  cookieStore.set(LOCALE_COOKIE_NAME, parsed.data.preferredLocale, {
    path: "/",
    maxAge: 31536000,
    sameSite: "lax",
  });

  revalidatePath("/account");
  revalidatePath("/", "layout");

  return {
    ok: true,
    data: {
      displayName: parsed.data.displayName,
      preferredLocale: parsed.data.preferredLocale,
    },
  };
}

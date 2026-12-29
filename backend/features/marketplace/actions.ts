"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@backend/supabase/server";
import { extractFieldErrors } from "@backend/validation/auth";
import {
  canTransitionListingStatus,
  createListingSchema,
  priceToPerKg,
  quantityToKg,
} from "@backend/validation/listing";
import type { ActionResult } from "@backend/domain/types";
import type { ListingStatus } from "@backend/domain/marketplace";

const VALID_STATUSES = new Set<ListingStatus>([
  "draft",
  "active",
  "paused",
  "sold",
  "archived",
]);

export async function createListingAction(
  formData: FormData,
): Promise<ActionResult<{ id: string }>> {
  const parsed = createListingSchema.safeParse({
    cropSlug: (formData.get("cropSlug") as string | null) ?? undefined,
    customCropName: (formData.get("customCropName") as string | null) ?? undefined,
    variety: (formData.get("variety") as string | null) ?? undefined,
    grade: (formData.get("grade") as string | null) ?? "standard",
    quantity: formData.get("quantity"),
    unit: (formData.get("unit") as string | null) ?? "kg",
    pricePerUnit: formData.get("pricePerUnit"),
    harvestDate: (formData.get("harvestDate") as string | null) ?? undefined,
    state: formData.get("state"),
    district: formData.get("district"),
    village: (formData.get("village") as string | null) ?? undefined,
    description: (formData.get("description") as string | null) ?? undefined,
    contactConsent: formData.get("contactConsent") === "true",
  });

  if (!parsed.success) {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: "Please check the highlighted listing fields.",
      fieldErrors: extractFieldErrors(parsed.error),
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      ok: false,
      code: "SUPABASE_NOT_CONFIGURED",
      message:
        "Supabase is not connected yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local to publish real listings.",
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
      message: "Please sign in before publishing a crop listing.",
      retryable: false,
    };
  }

  let cropId: string | null = null;
  if (parsed.data.cropSlug && parsed.data.cropSlug !== "other") {
    const { data: cropRow } = await supabase
      .from("crops")
      .select("id")
      .eq("slug", parsed.data.cropSlug)
      .maybeSingle<{ id: string }>();
    cropId = cropRow?.id ?? null;
  }

  const quantityKg = quantityToKg(parsed.data.quantity, parsed.data.unit);
  const pricePerKg = priceToPerKg(parsed.data.pricePerUnit, parsed.data.unit);

  const { data: created, error } = await supabase
    .from("listings")
    .insert({
      owner_id: user.id,
      crop_id: cropId,
      custom_crop_name:
        cropId === null ? parsed.data.customCropName?.trim() || null : null,
      variety: parsed.data.variety?.trim() || null,
      grade: parsed.data.grade,
      quantity_kg: quantityKg,
      display_unit: parsed.data.unit,
      price_per_kg: pricePerKg,
      harvest_date: parsed.data.harvestDate?.trim() || null,
      state: parsed.data.state.trim(),
      district: parsed.data.district.trim(),
      village: parsed.data.village?.trim() || null,
      description: parsed.data.description?.trim() || null,
      status: "active",
      contact_consent: parsed.data.contactConsent,
      published_at: new Date().toISOString(),
    })
    .select("id")
    .single<{ id: string }>();

  if (error || !created) {
    return {
      ok: false,
      code: "DATABASE_ERROR",
      message: error?.message ?? "Could not save listing right now.",
      retryable: true,
    };
  }

  revalidatePath("/market");
  revalidatePath("/dashboard/listings");

  return { ok: true, data: { id: created.id } };
}

export async function updateListingStatusAction(
  listingId: string,
  nextStatus: ListingStatus,
): Promise<ActionResult<{ id: string; status: ListingStatus }>> {
  if (!listingId || !VALID_STATUSES.has(nextStatus)) {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: "Invalid listing update request.",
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
      message: "Please sign in to manage your listings.",
    };
  }

  const { data: existing, error: fetchError } = await supabase
    .from("listings")
    .select("id, owner_id, status")
    .eq("id", listingId)
    .maybeSingle<{ id: string; owner_id: string; status: ListingStatus }>();

  if (fetchError || !existing) {
    return {
      ok: false,
      code: "DATABASE_ERROR",
      message: "Listing not found.",
    };
  }

  if (existing.owner_id !== user.id) {
    return {
      ok: false,
      code: "UNAUTHENTICATED",
      message: "You can only update your own listings.",
    };
  }

  if (!canTransitionListingStatus(existing.status, nextStatus)) {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: `Cannot change status from ${existing.status} to ${nextStatus}.`,
    };
  }

  const { error: updateError } = await supabase
    .from("listings")
    .update({
      status: nextStatus,
      ...(nextStatus === "active"
        ? { published_at: new Date().toISOString() }
        : {}),
    })
    .eq("id", listingId)
    .eq("owner_id", user.id);

  if (updateError) {
    return {
      ok: false,
      code: "DATABASE_ERROR",
      message: updateError.message,
      retryable: true,
    };
  }

  revalidatePath("/market");
  revalidatePath(`/market/${listingId}`);
  revalidatePath("/dashboard/listings");

  return { ok: true, data: { id: listingId, status: nextStatus } };
}

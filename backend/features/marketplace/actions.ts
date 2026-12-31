"use server";

import { listingId, mobileNumber } from "@backend/domain/contact";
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
    phone: formData.get("phone"),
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
    .rpc("publish_crop", {
      p_phone: parsed.data.phone,
      p_consent: parsed.data.contactConsent,
      p_listing: {
      crop_id: cropId,
      custom_crop_name:
        cropId === null ? parsed.data.customCropName?.trim() || parsed.data.cropSlug : null,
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
      },
    });

  if (error || !created) {
    return {
      ok: false,
      code: "DATABASE_ERROR",
      message: "Could not save listing right now.",
      retryable: true,
    };
  }

  revalidatePath("/market");
  revalidatePath("/dashboard/listings");

  return { ok: true, data: { id: created } };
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

export async function revealContact(id: string) {
  if (!listingId(id)) return "unavailable";
  const client = await createSupabaseServerClient();
  if (!client) return "failed";
  if (!(await client.auth.getUser()).data.user) return "login";
  const { data, error } = await client.rpc("reveal_listing_contact", { p_id: id });
  if (error) return "failed";
  if (data?.limited) return "limited";
  if (!data?.phone || !mobileNumber(data.phone)) return "unavailable";
  return { phone: String(data.phone), name: String(data.name) };
}

export async function changeContact(id: string, input: string | null, consent: boolean) {
  if (!listingId(id) || (input !== null && (typeof input !== "string" || !consent || !mobileNumber(input)))) return false;
  const client = await createSupabaseServerClient();
  if (!client) return false;
  const { error } = await client.rpc("set_listing_phone", {
    p_id: id, p_phone: input === null ? null : mobileNumber(input), p_consent: input !== null,
  });
  if (error) return false;
  revalidatePath("/dashboard/listings");
  revalidatePath(`/market/${id}`);
  return true;
}

export async function updateListingDetailsAction(
  id: string,
  formData: FormData,
): Promise<ActionResult<{ id: string }>> {
  if (!listingId(id)) {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: "Invalid listing ID.",
    };
  }

  const quantity = Number(formData.get("quantity"));
  const pricePerUnit = Number(formData.get("pricePerUnit"));
  const unitRaw = String(formData.get("unit") ?? "kg");
  const unit = unitRaw === "quintal" ? "quintal" : "kg";
  const variety = String(formData.get("variety") ?? "").trim().slice(0, 80);
  const state = String(formData.get("state") ?? "").trim().slice(0, 80);
  const district = String(formData.get("district") ?? "").trim().slice(0, 80);
  const description = String(formData.get("description") ?? "")
    .trim()
    .slice(0, 800);

  if (!Number.isFinite(quantity) || quantity <= 0) {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: "Quantity must be greater than zero.",
    };
  }
  if (!Number.isFinite(pricePerUnit) || pricePerUnit <= 0) {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: "Price must be greater than zero.",
    };
  }
  if (state.length < 2 || district.length < 2) {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: "State and district are required.",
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
      message: "Please sign in to edit your listing.",
    };
  }

  const { error } = await supabase
    .from("listings")
    .update({
      quantity_kg: quantityToKg(quantity, unit),
      display_unit: unit,
      price_per_kg: priceToPerKg(pricePerUnit, unit),
      variety: variety || null,
      state,
      district,
      description: description || null,
    })
    .eq("id", id)
    .eq("owner_id", user.id);

  if (error) {
    return {
      ok: false,
      code: "DATABASE_ERROR",
      message: "Could not save listing changes right now.",
      retryable: true,
    };
  }

  revalidatePath("/");
  revalidatePath("/market");
  revalidatePath(`/market/${id}`);
  revalidatePath("/dashboard/listings");
  return { ok: true, data: { id } };
}

export async function deleteListingAction(
  id: string,
): Promise<ActionResult<{ id: string }>> {
  if (!listingId(id)) {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: "Invalid listing ID.",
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
      message: "Please sign in to delete your listing.",
    };
  }

  const { error } = await supabase
    .from("listings")
    .delete()
    .eq("id", id)
    .eq("owner_id", user.id);

  if (error) {
    return {
      ok: false,
      code: "DATABASE_ERROR",
      message: "Could not delete listing right now.",
      retryable: true,
    };
  }

  revalidatePath("/");
  revalidatePath("/market");
  revalidatePath("/dashboard/listings");
  return { ok: true, data: { id } };
}

export async function updateListingImageAction(
  id: string,
  imageUrl: string | null,
): Promise<ActionResult<{ id: string; imageUrl: string | null }>> {
  if (!listingId(id)) {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: "Invalid listing ID.",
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
      message: "Please sign in to update listing photos.",
    };
  }

  let normalizedUrl: string | null = null;
  if (imageUrl !== null) {
    const baseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/+$/, "");
    const allowedPrefix = `${baseUrl}/storage/v1/object/public/listing-photos/${user.id}/`;
    if (
      !baseUrl ||
      typeof imageUrl !== "string" ||
      imageUrl.length > 500 ||
      !imageUrl.startsWith(allowedPrefix)
    ) {
      return {
        ok: false,
        code: "VALIDATION_ERROR",
        message: "Invalid listing photo URL.",
      };
    }
    normalizedUrl = imageUrl;
  }

  const { error } = await supabase
    .from("listings")
    .update({ image_url: normalizedUrl })
    .eq("id", id)
    .eq("owner_id", user.id);

  if (error) {
    return {
      ok: false,
      code: "DATABASE_ERROR",
      message: "Could not save listing photo right now.",
      retryable: true,
    };
  }

  revalidatePath("/");
  revalidatePath("/market");
  revalidatePath(`/market/${id}`);
  revalidatePath("/dashboard/listings");
  return { ok: true, data: { id, imageUrl: normalizedUrl } };
}

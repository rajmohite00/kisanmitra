"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@backend/supabase/server";
import { extractFieldErrors } from "@backend/validation/auth";
import { priceToPerKg, quantityToKg } from "@backend/validation/listing";
import {
  createBuyerDemandSchema,
  createOfferSchema,
  createReportSchema,
} from "@backend/validation/offers";
import type { ActionResult } from "@backend/domain/types";

export async function submitOfferAction(
  formData: FormData,
): Promise<ActionResult<{ id: string }>> {
  const parsed = createOfferSchema.safeParse({
    listingId: formData.get("listingId"),
    quantity: formData.get("quantity"),
    unit: formData.get("unit") ?? "kg",
    pricePerUnit: formData.get("pricePerUnit"),
    pickupOption: formData.get("pickupOption") ?? "buyer_pickup",
    message: (formData.get("message") as string | null) ?? undefined,
  });

  if (!parsed.success) {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: "Please check your offer details.",
      fieldErrors: extractFieldErrors(parsed.error),
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      ok: false,
      code: "SUPABASE_NOT_CONFIGURED",
      message:
        "Supabase is not connected yet. Connect .env.local to send real offers.",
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
      message: "Please sign in to make an offer.",
      retryable: false,
    };
  }

  const { data: created, error } = await supabase
    .from("offers")
    .insert({
      listing_id: parsed.data.listingId,
      buyer_id: user.id,
      quantity_kg: quantityToKg(parsed.data.quantity, parsed.data.unit),
      offered_price_per_kg: priceToPerKg(
        parsed.data.pricePerUnit,
        parsed.data.unit,
      ),
      pickup_option: parsed.data.pickupOption,
      message: parsed.data.message?.trim() || null,
      status: "pending",
    })
    .select("id")
    .single<{ id: string }>();

  if (error || !created) {
    return {
      ok: false,
      code: "DATABASE_ERROR",
      message: error?.message ?? "Could not submit offer.",
      retryable: true,
    };
  }

  revalidatePath("/dashboard/listings");
  revalidatePath(`/market/${parsed.data.listingId}`);
  return { ok: true, data: { id: created.id } };
}

export async function createBuyerRequestAction(
  formData: FormData,
): Promise<ActionResult<{ id: string }>> {
  const parsed = createBuyerDemandSchema.safeParse({
    cropSlug: (formData.get("cropSlug") as string | null) ?? undefined,
    customCropName: (formData.get("customCropName") as string | null) ?? undefined,
    quantity: formData.get("quantity"),
    unit: formData.get("unit") ?? "quintal",
    targetPricePerUnit: formData.get("targetPricePerUnit") ?? "",
    state: formData.get("state"),
    district: formData.get("district"),
    dueDate: (formData.get("dueDate") as string | null) ?? undefined,
    notes: (formData.get("notes") as string | null) ?? undefined,
  });

  if (!parsed.success) {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: "Please check your buyer requirement details.",
      fieldErrors: extractFieldErrors(parsed.error),
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      ok: false,
      code: "SUPABASE_NOT_CONFIGURED",
      message:
        "Supabase is not connected yet. Connect .env.local to post live buyer requirements.",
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
      message: "Please sign in to post a buyer requirement.",
      retryable: false,
    };
  }

  const hasTargetPrice =
    typeof parsed.data.targetPricePerUnit === "number" &&
    parsed.data.targetPricePerUnit > 0;

  const { data: created, error } = await supabase
    .from("buyer_requests")
    .insert({
      buyer_id: user.id,
      crop_slug:
        parsed.data.cropSlug && parsed.data.cropSlug !== "other"
          ? parsed.data.cropSlug
          : null,
      custom_crop_name:
        parsed.data.cropSlug === "other"
          ? parsed.data.customCropName?.trim() || null
          : null,
      quantity_kg: quantityToKg(parsed.data.quantity, parsed.data.unit),
      display_unit: parsed.data.unit,
      target_price_per_kg: hasTargetPrice
        ? priceToPerKg(
            parsed.data.targetPricePerUnit as number,
            parsed.data.unit,
          )
        : null,
      state: parsed.data.state.trim(),
      district: parsed.data.district.trim(),
      due_date: parsed.data.dueDate?.trim() || null,
      notes: parsed.data.notes?.trim() || null,
      status: "open",
    })
    .select("id")
    .single<{ id: string }>();

  if (error || !created) {
    return {
      ok: false,
      code: "DATABASE_ERROR",
      message: error?.message ?? "Could not post requirement.",
      retryable: true,
    };
  }

  revalidatePath("/market/demand");
  return { ok: true, data: { id: created.id } };
}

export async function submitReportAction(
  formData: FormData,
): Promise<ActionResult<{ id: string }>> {
  const parsed = createReportSchema.safeParse({
    targetType: formData.get("targetType"),
    targetId: formData.get("targetId"),
    reason: formData.get("reason"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: "Please provide a brief reason for your report.",
      fieldErrors: extractFieldErrors(parsed.error),
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      ok: false,
      code: "SUPABASE_NOT_CONFIGURED",
      message:
        "Supabase is not connected yet. Reporting will submit once .env.local is configured.",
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
      message: "Please sign in to submit a report.",
      retryable: false,
    };
  }

  const { data: created, error } = await supabase
    .from("reports")
    .insert({
      reporter_id: user.id,
      target_type: parsed.data.targetType,
      target_id: parsed.data.targetId,
      reason: parsed.data.reason.trim(),
      status: "open",
    })
    .select("id")
    .single<{ id: string }>();

  if (error || !created) {
    return {
      ok: false,
      code: "DATABASE_ERROR",
      message: error?.message ?? "Could not submit report.",
      retryable: true,
    };
  }

  return { ok: true, data: { id: created.id } };
}


export async function respondToOfferAction(
  offerId: string,
  decision: "accepted" | "declined",
): Promise<ActionResult<{ id: string; status: "accepted" | "declined" }>> {
  if (!offerId || (decision !== "accepted" && decision !== "declined")) {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: "Invalid offer decision.",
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
      message: "Please sign in to respond to offers.",
    };
  }

  // Verify the caller owns the parent listing before updating offer status.
  const { data: offerRow, error: fetchError } = await supabase
    .from("offers")
    .select("id, status, listings!inner(owner_id)")
    .eq("id", offerId)
    .eq("listings.owner_id", user.id)
    .maybeSingle<{ id: string; status: string }>();

  if (fetchError || !offerRow) {
    return {
      ok: false,
      code: "DATABASE_ERROR",
      message: "Offer not found or access denied.",
    };
  }

  if (offerRow.status !== "pending") {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: `Offer is already ${offerRow.status}.`,
    };
  }

  const { error: updateError } = await supabase
    .from("offers")
    .update({ status: decision })
    .eq("id", offerId);

  if (updateError) {
    return {
      ok: false,
      code: "DATABASE_ERROR",
      message: "Could not update offer status right now.",
      retryable: true,
    };
  }

  revalidatePath("/dashboard/listings");
  return { ok: true, data: { id: offerId, status: decision } };
}

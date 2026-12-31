"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@backend/supabase/server";
import { isSupabaseConfigured } from "@backend/supabase/config";
import type { ActionResult } from "@backend/domain/types";

export interface CloudHealthLog {
  id: string;
  cropSlug: string;
  notes: string | null;
  imageUrl: string | null;
  createdAt: string;
}

export async function getMyHealthLogs(): Promise<{
  authenticated: boolean;
  items: CloudHealthLog[];
}> {
  if (!isSupabaseConfigured()) return { authenticated: false, items: [] };
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { authenticated: false, items: [] };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { authenticated: false, items: [] };

  const { data, error } = await supabase
    .from("crop_health_logs")
    .select("id, crop_slug, notes, image_url, created_at")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error || !data) return { authenticated: true, items: [] };
  return {
    authenticated: true,
    items: data.map((row) => ({
      id: String(row.id),
      cropSlug: String(row.crop_slug),
      notes: row.notes ? String(row.notes) : null,
      imageUrl: row.image_url ? String(row.image_url) : null,
      createdAt: String(row.created_at),
    })),
  };
}

export async function createHealthLogAction(input: {
  cropSlug: string;
  notes?: string;
  imageUrl?: string | null;
}): Promise<ActionResult<CloudHealthLog>> {
  const cropSlug = String(input.cropSlug ?? "").trim().slice(0, 64);
  if (cropSlug.length < 2) {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: "Please choose or enter a crop name.",
    };
  }
  const notes = String(input.notes ?? "").trim().slice(0, 1000) || null;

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
      message: "Please sign in to save crop health photos.",
    };
  }

  let normalizedUrl: string | null = null;
  if (input.imageUrl) {
    const baseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/+$/, "");
    const allowedPrefix = `${baseUrl}/storage/v1/object/public/crop-health-photos/${user.id}/`;
    if (
      !baseUrl ||
      typeof input.imageUrl !== "string" ||
      input.imageUrl.length > 500 ||
      !input.imageUrl.startsWith(allowedPrefix)
    ) {
      return {
        ok: false,
        code: "VALIDATION_ERROR",
        message: "Invalid health photo URL.",
      };
    }
    normalizedUrl = input.imageUrl;
  }

  const { data, error } = await supabase
    .from("crop_health_logs")
    .insert({
      owner_id: user.id,
      crop_slug: cropSlug,
      notes,
      image_url: normalizedUrl,
    })
    .select("id, crop_slug, notes, image_url, created_at")
    .single();

  if (error || !data) {
    return {
      ok: false,
      code: "DATABASE_ERROR",
      message: "Could not save crop health log right now.",
      retryable: true,
    };
  }

  revalidatePath("/dashboard/health-history");
  return {
    ok: true,
    data: {
      id: String(data.id),
      cropSlug: String(data.crop_slug),
      notes: data.notes ? String(data.notes) : null,
      imageUrl: data.image_url ? String(data.image_url) : null,
      createdAt: String(data.created_at),
    },
  };
}

export async function deleteHealthLogAction(
  id: string,
): Promise<ActionResult<{ id: string }>> {
  if (!id || id.length < 10) {
    return { ok: false, code: "VALIDATION_ERROR", message: "Invalid log ID." };
  }
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      ok: false,
      code: "SUPABASE_NOT_CONFIGURED",
      message: "Supabase is not configured.",
    };
  }
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return {
      ok: false,
      code: "UNAUTHENTICATED",
      message: "Please sign in first.",
    };
  }
  const { error } = await supabase
    .from("crop_health_logs")
    .delete()
    .eq("id", id)
    .eq("owner_id", user.id);

  if (error) {
    return {
      ok: false,
      code: "DATABASE_ERROR",
      message: "Could not delete log right now.",
    };
  }

  revalidatePath("/dashboard/health-history");
  return { ok: true, data: { id } };
}

"use client";

import { createSupabaseBrowserClient } from "@frontend/lib/supabase/client";
import { validateListingImageFile } from "@backend/validation/listing";

const BUCKET_NAME = "listing-photos";
const MAX_DIMENSION = 1200;
const WEBP_QUALITY = 0.82;

async function compressImageToWebp(file: File): Promise<{
  blob: Blob;
  contentType: string;
  extension: string;
}> {
  if (typeof document === "undefined" || typeof createImageBitmap !== "function") {
    const ext =
      file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
    return { blob: file, contentType: file.type, extension: ext };
  }

  try {
    const bitmap = await createImageBitmap(file);
    let width = bitmap.width;
    let height = bitmap.height;

    if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
      const scale = Math.min(MAX_DIMENSION / width, MAX_DIMENSION / height);
      width = Math.max(1, Math.round(width * scale));
      height = Math.max(1, Math.round(height * scale));
    }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      bitmap.close();
      const ext =
        file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
      return { blob: file, contentType: file.type, extension: ext };
    }

    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    const webpBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", WEBP_QUALITY),
    );

    if (webpBlob && webpBlob.size > 0) {
      return { blob: webpBlob, contentType: "image/webp", extension: "webp" };
    }
  } catch {
    // Fallback to original validated file if browser cannot decode/encode WebP
  }

  const ext =
    file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  return { blob: file, contentType: file.type, extension: ext };
}

export async function uploadListingPhoto(
  listingId: string,
  file: File,
): Promise<{ ok: true; publicUrl: string } | { ok: false; message: string }> {
  const check = validateListingImageFile(file);
  if (!check.ok) {
    return { ok: false, message: check.message };
  }

  const supabase = createSupabaseBrowserClient();
  if (!supabase) {
    return { ok: false, message: "Supabase storage is not configured." };
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    return { ok: false, message: "Please sign in before uploading a photo." };
  }

  const compressed = await compressImageToWebp(file);
  const safePath = `${user.id}/${listingId}-${Date.now()}.${compressed.extension}`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(safePath, compressed.blob, {
      contentType: compressed.contentType,
      upsert: false,
      cacheControl: "31536000",
    });

  if (uploadError) {
    return {
      ok: false,
      message: uploadError.message || "Could not upload photo right now.",
    };
  }

  const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(safePath);
  if (!data?.publicUrl) {
    return { ok: false, message: "Could not resolve uploaded photo URL." };
  }

  return { ok: true, publicUrl: data.publicUrl };
}

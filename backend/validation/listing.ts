import { mobileNumber } from "@backend/domain/contact";
import { z } from "zod";
import {
  KG_PER_QUINTAL,
  roundMoney,
  type ListingStatus,
  type QuantityUnit,
} from "@backend/domain/marketplace";

export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const createListingSchema = z
  .object({
    cropSlug: z.string().trim().max(40).optional(),
    customCropName: z
      .string()
      .trim()
      .max(60, "Crop name must be 60 characters or fewer")
      .optional(),
    variety: z
      .string()
      .trim()
      .max(60, "Variety must be 60 characters or fewer")
      .optional(),
    grade: z.enum(["a", "b", "standard"]).default("standard"),
    quantity: z.coerce
      .number()
      .finite("Enter a valid quantity")
      .positive("Quantity must be greater than 0")
      .max(1_000_000, "Quantity is too large"),
    unit: z.enum(["kg", "quintal"]).default("kg"),
    pricePerUnit: z.coerce
      .number()
      .finite("Enter a valid price")
      .positive("Price must be greater than 0")
      .max(10_000_000, "Price is too large"),
    harvestDate: z
      .string()
      .trim()
      .refine(
        (val) => !val || /^\d{4}-\d{2}-\d{2}$/.test(val),
        "Use a valid date (YYYY-MM-DD)",
      )
      .optional(),
    state: z
      .string()
      .trim()
      .min(2, "State is required")
      .max(60, "State must be 60 characters or fewer"),
    district: z
      .string()
      .trim()
      .min(2, "District is required")
      .max(60, "District must be 60 characters or fewer"),
    village: z
      .string()
      .trim()
      .max(60, "Village must be 60 characters or fewer")
      .optional(),
    description: z
      .string()
      .trim()
      .max(1000, "Description must be 1000 characters or fewer")
      .optional(),
    phone: z.string().max(24).transform(mobileNumber).pipe(z.string()),
    contactConsent: z.literal(true),
  })
  .refine(
    (data) =>
      Boolean(data.cropSlug && data.cropSlug !== "other") ||
      Boolean(data.customCropName && data.customCropName.trim().length >= 2),
    {
      message: "Choose a crop or enter a custom crop name (min 2 characters)",
      path: ["cropSlug"],
    },
  );

export type CreateListingInput = z.infer<typeof createListingSchema>;

export function quantityToKg(quantity: number, unit: QuantityUnit): number {
  if (unit === "quintal") {
    return roundMoney(quantity * KG_PER_QUINTAL);
  }
  return roundMoney(quantity);
}

export function priceToPerKg(pricePerUnit: number, unit: QuantityUnit): number {
  if (unit === "quintal") {
    return roundMoney(pricePerUnit / KG_PER_QUINTAL);
  }
  return roundMoney(pricePerUnit);
}

const ALLOWED_TRANSITIONS: Record<ListingStatus, readonly ListingStatus[]> = {
  draft: ["active", "archived"],
  active: ["paused", "sold", "archived"],
  paused: ["active", "sold", "archived"],
  sold: ["archived"],
  archived: [],
};

export function canTransitionListingStatus(
  from: ListingStatus,
  to: ListingStatus,
): boolean {
  return ALLOWED_TRANSITIONS[from].includes(to);
}

export function getAllowedNextStatuses(
  from: ListingStatus,
): readonly ListingStatus[] {
  return ALLOWED_TRANSITIONS[from];
}

export function validateListingImageFile(file: {
  type: string;
  size: number;
}): { ok: true } | { ok: false; message: string } {
  if (
    !(ALLOWED_IMAGE_TYPES as readonly string[]).includes(file.type)
  ) {
    return {
      ok: false,
      message: "Only JPG, PNG, or WebP images are allowed.",
    };
  }
  if (file.size <= 0) {
    return {
      ok: false,
      message: "Selected image file is empty.",
    };
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return {
      ok: false,
      message: "Image size must be 5 MB or smaller.",
    };
  }
  return { ok: true };
}

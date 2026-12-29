import { z } from "zod";
import type { OfferStatus } from "@backend/domain/offers";

export const createOfferSchema = z.object({
  listingId: z.string().trim().min(1, "Listing is required"),
  quantity: z.coerce
    .number()
    .finite("Enter a valid quantity")
    .positive("Quantity must be greater than 0")
    .max(1_000_000, "Quantity is too large"),
  unit: z.enum(["kg", "quintal"]).default("kg"),
  pricePerUnit: z.coerce
    .number()
    .finite("Enter a valid price")
    .positive("Offered price must be greater than 0")
    .max(10_000_000, "Price is too large"),
  pickupOption: z
    .enum(["buyer_pickup", "farm_gate", "negotiable"])
    .default("buyer_pickup"),
  message: z
    .string()
    .trim()
    .max(500, "Message must be 500 characters or fewer")
    .optional(),
});

export const createBuyerDemandSchema = z
  .object({
    cropSlug: z.string().trim().max(40).optional(),
    customCropName: z
      .string()
      .trim()
      .max(60, "Crop name must be 60 characters or fewer")
      .optional(),
    quantity: z.coerce
      .number()
      .finite("Enter a valid quantity")
      .positive("Quantity must be greater than 0")
      .max(1_000_000, "Quantity is too large"),
    unit: z.enum(["kg", "quintal"]).default("quintal"),
    targetPricePerUnit: z
      .union([z.literal(""), z.coerce.number().finite().positive().max(10_000_000)])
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
    dueDate: z
      .string()
      .trim()
      .refine(
        (val) => !val || /^\d{4}-\d{2}-\d{2}$/.test(val),
        "Use a valid date (YYYY-MM-DD)",
      )
      .optional(),
    notes: z
      .string()
      .trim()
      .max(600, "Notes must be 600 characters or fewer")
      .optional(),
  })
  .refine(
    (data) =>
      Boolean(data.cropSlug && data.cropSlug !== "other") ||
      Boolean(data.customCropName && data.customCropName.trim().length >= 2),
    {
      message: "Choose a crop or enter a custom crop name",
      path: ["cropSlug"],
    },
  );

export const createReportSchema = z.object({
  targetType: z.enum(["listing", "buyer_request"]),
  targetId: z.string().trim().min(1),
  reason: z
    .string()
    .trim()
    .min(4, "Please describe the issue briefly (min 4 characters)")
    .max(400, "Reason must be 400 characters or fewer"),
});

export function canActorTransitionOffer(
  current: OfferStatus,
  next: OfferStatus,
  actor: "buyer" | "seller",
): boolean {
  if (current !== "pending") return false;
  if (actor === "buyer") return next === "cancelled";
  return next === "accepted" || next === "declined";
}

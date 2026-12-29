import type { SupportedLocale } from "@frontend/lib/config/brand";
import type { QuantityUnit } from "@backend/domain/marketplace";

export type OfferStatus = "pending" | "accepted" | "declined" | "cancelled";
export type PickupOption = "buyer_pickup" | "farm_gate" | "negotiable";
export type DemandStatus = "open" | "closed" | "expired";
export type ReportTargetType = "listing" | "buyer_request";

export interface BuyerDemandRequest {
  id: string;
  cropSlug: string | null;
  cropNames: Record<SupportedLocale, string>;
  customCropName: string | null;
  quantityKg: number;
  displayUnit: QuantityUnit;
  targetPricePerKg: number | null;
  state: string;
  district: string;
  dueDate: string | null;
  notes: string | null;
  status: DemandStatus;
  buyerDisplayName: string;
  createdAt: string;
  isDemo: boolean;
}

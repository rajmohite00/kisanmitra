import type { SupportedLocale } from "@frontend/lib/config/brand";

export type CropCategory =
  | "grains"
  | "pulses"
  | "vegetables"
  | "fruits"
  | "oilseeds"
  | "fibre"
  | "other";

export type QuantityUnit = "kg" | "quintal";
export type ListingGrade = "a" | "b" | "standard";
export type ListingStatus = "draft" | "active" | "paused" | "sold" | "archived";
export type MarketplaceSort =
  | "newest"
  | "price_asc"
  | "price_desc"
  | "quantity_desc";

export interface CropCatalogItem {
  slug: string;
  category: CropCategory;
  names: Record<SupportedLocale, string>;
  synonyms: string[];
}

export interface PublicListing {
  id: string;
  cropSlug: string;
  cropCategory: CropCategory;
  cropNames: Record<SupportedLocale, string>;
  customCropName: string | null;
  variety: string | null;
  grade: ListingGrade;
  quantityKg: number;
  displayUnit: QuantityUnit;
  pricePerKg: number;
  harvestDate: string | null;
  state: string;
  district: string;
  description: string | null;
  imageUrl?: string | null;
  status: ListingStatus;
  contactConsent?: boolean;
  farmerDisplayName: string;
  publishedAt: string;
  isDemo: boolean;
}

export interface MarketplaceQuery {
  q?: string;
  category?: CropCategory;
  crop?: string;
  state?: string;
  grade?: ListingGrade;
  minKg?: number;
  minPrice?: number;
  maxPrice?: number;
  sort?: MarketplaceSort;
  page?: number;
  pageSize?: number;
}

export interface MarketplaceResult {
  items: PublicListing[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  source: "demo" | "supabase";
  regions?: {state: string; crops: string[]}[];
  availableStates: string[];
}

export const KG_PER_QUINTAL = 100;

export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function quantityFromKg(kg: number, unit: QuantityUnit): number {
  if (unit === "quintal") {
    return roundMoney(kg / KG_PER_QUINTAL);
  }
  return roundMoney(kg);
}

export function priceFromPerKg(pricePerKg: number, unit: QuantityUnit): number {
  if (unit === "quintal") {
    return roundMoney(pricePerKg * KG_PER_QUINTAL);
  }
  return roundMoney(pricePerKg);
}

export function formatInr(amount: number, locale: SupportedLocale): string {
  const intlLocale =
    locale === "hi" ? "hi-IN" : locale === "mr" ? "mr-IN" : "en-IN";
  return new Intl.NumberFormat(intlLocale, {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount);
}

export function getLocalizedCropName(
  listing: Pick<PublicListing, "cropNames" | "customCropName">,
  locale: SupportedLocale,
): string {
  return listing.customCropName ?? listing.cropNames[locale] ?? listing.cropNames.en;
}

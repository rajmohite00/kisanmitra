import { createSupabaseServerClient } from "@backend/supabase/server";
import { isSupabaseConfigured } from "@backend/supabase/config";
import {
  CORE_CROPS,
  CROP_BY_SLUG,
  DEMO_LISTINGS,
} from "@backend/data/demo-listings";
import type {
  CropCategory,
  ListingGrade,
  ListingStatus,
  MarketplaceQuery,
  MarketplaceResult,
  PublicListing,
  QuantityUnit,
} from "@backend/domain/marketplace";

const DEFAULT_PAGE_SIZE = 6;

function normalizeText(value: string): string {
  return value.trim().toLowerCase();
}

function matchesSearch(listing: PublicListing, rawQuery: string): boolean {
  const q = normalizeText(rawQuery);
  if (!q) return true;

  const crop = CROP_BY_SLUG.get(listing.cropSlug);
  const haystack = [
    listing.cropNames.en,
    listing.cropNames.hi,
    listing.cropNames.mr,
    listing.customCropName ?? "",
    listing.variety ?? "",
    listing.state,
    listing.district,
    listing.farmerDisplayName,
    listing.cropCategory,
    ...(crop?.synonyms ?? []),
  ]
    .join(" ")
    .toLowerCase();

  return haystack.includes(q);
}

export function filterAndPaginateListings(
  listings: PublicListing[],
  query: MarketplaceQuery,
  source: "demo" | "supabase",
): MarketplaceResult {
  const pageSize = Math.min(Math.max(query.pageSize ?? DEFAULT_PAGE_SIZE, 1), 24);
  const requestedPage = Math.max(query.page ?? 1, 1);

  const availableStates = Array.from(
    new Set(listings.map((l) => l.state)),
  ).sort((a, b) => a.localeCompare(b));

  let filtered = listings.filter((item) => item.status === "active");

  if (query.q) {
    filtered = filtered.filter((item) => matchesSearch(item, query.q ?? ""));
  }
  if (query.category) {
    filtered = filtered.filter((item) => item.cropCategory === query.category);
  }
  if (query.crop) {
    filtered = filtered.filter((item) => item.cropSlug === query.crop);
  }
  if (query.state) {
    const target = normalizeText(query.state);
    filtered = filtered.filter((item) => normalizeText(item.state) === target);
  }
  const minKg = query.minKg;
  if (minKg && minKg > 0) filtered = filtered.filter(item => item.quantityKg >= minKg);
  if (query.grade) {
    filtered = filtered.filter((item) => item.grade === query.grade);
  }
  if (typeof query.minPrice === "number" && !Number.isNaN(query.minPrice)) {
    filtered = filtered.filter((item) => item.pricePerKg >= query.minPrice!);
  }
  if (typeof query.maxPrice === "number" && !Number.isNaN(query.maxPrice)) {
    filtered = filtered.filter((item) => item.pricePerKg <= query.maxPrice!);
  }

  const sort = query.sort ?? "newest";
  filtered = [...filtered].sort((a, b) => {
    switch (sort) {
      case "price_asc":
        return a.pricePerKg - b.pricePerKg;
      case "price_desc":
        return b.pricePerKg - a.pricePerKg;
      case "quantity_desc":
        return b.quantityKg - a.quantityKg;
      case "newest":
      default:
        return (
          new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
        );
    }
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(requestedPage, totalPages);
  const start = (page - 1) * pageSize;
  const items = filtered.slice(start, start + pageSize);

  return {
    items,
    total,
    page,
    pageSize,
    totalPages,
    source,
    availableStates,
    regions: availableStates.map(state => ({state, crops: [...new Set(listings
      .filter(item => item.status === "active" && item.state === state)
      .map(item => item.cropSlug))]})),
  };
}

interface SupabaseListingRow {
  id: string;
  contact_consent: boolean;
  custom_crop_name: string | null;
  variety: string | null;
  grade: string;
  quantity_kg: number | string;
  display_unit: string;
  price_per_kg: number | string;
  harvest_date: string | null;
  state: string;
  district: string;
  description: string | null;
  image_url: string | null;
  status: string;
  published_at: string | null;
  created_at: string;
  crops: {
    slug: string;
    category: string;
    name_en: string;
    name_hi: string;
    name_mr: string;
  } | null;
  profiles: {
    display_name: string;
  } | null;
}

function mapSupabaseListing(row: SupabaseListingRow): PublicListing {
  return {
    id: row.id,
    cropSlug: row.crops?.slug ?? "other",
    cropCategory: (row.crops?.category ?? "other") as CropCategory,
    cropNames: {
      en: row.crops?.name_en ?? row.custom_crop_name ?? "Produce",
      hi: row.crops?.name_hi ?? row.custom_crop_name ?? "उपज",
      mr: row.crops?.name_mr ?? row.custom_crop_name ?? "शेतीमाल",
    },
    customCropName: row.custom_crop_name,
    variety: row.variety,
    grade: row.grade as ListingGrade,
    quantityKg: Number(row.quantity_kg),
    displayUnit: row.display_unit as QuantityUnit,
    pricePerKg: Number(row.price_per_kg),
    harvestDate: row.harvest_date,
    state: row.state,
    district: row.district,
    description: row.description,
    imageUrl: row.image_url,
    status: row.status as ListingStatus,
    contactConsent: row.contact_consent,
    farmerDisplayName: row.profiles?.display_name ?? "Farmer",
    publishedAt: row.published_at ?? row.created_at,
    isDemo: false,
  };
}

export async function getPublicListings(
  query: MarketplaceQuery = {},
): Promise<MarketplaceResult> {
  if (!isSupabaseConfigured()) {
    return filterAndPaginateListings(DEMO_LISTINGS, query, "demo");
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return filterAndPaginateListings(DEMO_LISTINGS, query, "demo");
  }

  const { data, error } = await supabase
    .from("listings")
    .select(
      `id, contact_consent, custom_crop_name, variety, grade, quantity_kg, display_unit, price_per_kg,
       harvest_date, state, district, description, image_url, status, published_at, created_at,
       crops ( slug, category, name_en, name_hi, name_mr ),
       profiles ( display_name )`,
    )
    .eq("status", "active")
    .order("published_at", { ascending: false })
    .returns<SupabaseListingRow[]>();

  if (error || !data) {
    return filterAndPaginateListings(DEMO_LISTINGS, query, "demo");
  }

  const mapped = data.map(mapSupabaseListing);
  return filterAndPaginateListings(mapped, query, "supabase");
}

export async function getPublicListingById(
  id: string,
): Promise<PublicListing | null> {
  if (id.startsWith("demo-")) {
    return DEMO_LISTINGS.find((item) => item.id === id) ?? null;
  }

  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return null;
  }

  const { data, error } = await supabase
    .from("listings")
    .select(
      `id, contact_consent, custom_crop_name, variety, grade, quantity_kg, display_unit, price_per_kg,
       harvest_date, state, district, description, image_url, status, published_at, created_at,
       crops ( slug, category, name_en, name_hi, name_mr ),
       profiles ( display_name )`,
    )
    .eq("id", id)
    .eq("status", "active")
    .maybeSingle<SupabaseListingRow>();

  if (error || !data) {
    return null;
  }

  return mapSupabaseListing(data);
}

export function getCoreCropCatalog() {
  return CORE_CROPS;
}

export interface ReceivedOffer {
  id: string;
  listing_id: string;
  created_at: string;
  quantity_kg: number;
  offered_price_per_kg: number;
  pickup_option: string;
  status: string;
  message: string | null;
}

export interface MyListingsResult {
  offers?: ReceivedOffer[];
  loadFailed?: boolean;
  configured: boolean;
  authenticated: boolean;
  items: PublicListing[];
}

export async function getMyListings(): Promise<MyListingsResult> {
  if (!isSupabaseConfigured()) {
    return { configured: false, authenticated: false, items: [] };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { configured: false, authenticated: false, items: [] };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { configured: true, authenticated: false, items: [] };
  }

  const { data, error } = await supabase
    .from("listings")
    .select(
      `id, contact_consent, custom_crop_name, variety, grade, quantity_kg, display_unit, price_per_kg,
       harvest_date, state, district, description, image_url, status, published_at, created_at,
       crops ( slug, category, name_en, name_hi, name_mr ),
       profiles ( display_name )`,
    )
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false })
    .returns<SupabaseListingRow[]>();

  if (error || !data) {
    return { configured: true, authenticated: true, items: [], loadFailed: true };
  }

  const inbox = await supabase.from("offers")
    .select("id,listing_id,created_at,quantity_kg,offered_price_per_kg,pickup_option,status,message,listings!inner(owner_id)")
    .eq("listings.owner_id", user.id)
    .order("created_at", { ascending: false })
    .returns<ReceivedOffer[]>();
  return {
    configured: true,
    authenticated: true,
    offers: inbox.data ?? [],
    loadFailed: Boolean(inbox.error),
    items: data.map(mapSupabaseListing),
  };
}

export async function getPendingOffersCount(): Promise<number> {
  if (!isSupabaseConfigured()) return 0;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return 0;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return 0;

  const { count, error } = await supabase
    .from("offers")
    .select("id,listings!inner(owner_id)", { count: "exact", head: true })
    .eq("listings.owner_id", user.id)
    .eq("status", "pending");

  if (error || typeof count !== "number") return 0;
  return count;
}

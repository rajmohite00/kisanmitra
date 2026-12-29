import { createSupabaseServerClient } from "@backend/supabase/server";
import { isSupabaseConfigured } from "@backend/supabase/config";
import { CROP_BY_SLUG } from "@backend/data/demo-listings";
import { DEMO_BUYER_REQUESTS } from "@backend/data/demo-demand";
import type { BuyerDemandRequest, DemandStatus } from "@backend/domain/offers";
import type { QuantityUnit } from "@backend/domain/marketplace";

interface BuyerRequestRow {
  id: string;
  crop_slug: string | null;
  custom_crop_name: string | null;
  quantity_kg: number | string;
  display_unit: string;
  target_price_per_kg: number | string | null;
  state: string;
  district: string;
  due_date: string | null;
  notes: string | null;
  status: string;
  created_at: string;
  profiles: { display_name: string } | null;
}

export interface DemandBoardResult {
  items: BuyerDemandRequest[];
  source: "demo" | "supabase";
  configured: boolean;
  authenticated: boolean;
}

export async function getPublicBuyerRequests(): Promise<DemandBoardResult> {
  if (!isSupabaseConfigured()) {
    return {
      items: DEMO_BUYER_REQUESTS,
      source: "demo",
      configured: false,
      authenticated: false,
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      items: DEMO_BUYER_REQUESTS,
      source: "demo",
      configured: false,
      authenticated: false,
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from("buyer_requests")
    .select(
      `id, crop_slug, custom_crop_name, quantity_kg, display_unit, target_price_per_kg,
       state, district, due_date, notes, status, created_at,
       profiles ( display_name )`,
    )
    .eq("status", "open")
    .order("created_at", { ascending: false })
    .returns<BuyerRequestRow[]>();

  if (error || !data) {
    return {
      items: DEMO_BUYER_REQUESTS,
      source: "demo",
      configured: true,
      authenticated: Boolean(user),
    };
  }

  const mapped: BuyerDemandRequest[] = data.map((row) => {
    const crop = row.crop_slug ? CROP_BY_SLUG.get(row.crop_slug) : undefined;
    return {
      id: row.id,
      cropSlug: row.crop_slug,
      cropNames: crop?.names ?? {
        en: row.custom_crop_name ?? "Produce",
        hi: row.custom_crop_name ?? "उपज",
        mr: row.custom_crop_name ?? "शेतीमाल",
      },
      customCropName: row.custom_crop_name,
      quantityKg: Number(row.quantity_kg),
      displayUnit: row.display_unit as QuantityUnit,
      targetPricePerKg:
        row.target_price_per_kg !== null
          ? Number(row.target_price_per_kg)
          : null,
      state: row.state,
      district: row.district,
      dueDate: row.due_date,
      notes: row.notes,
      status: row.status as DemandStatus,
      buyerDisplayName: row.profiles?.display_name ?? "Buyer",
      createdAt: row.created_at,
      isDemo: false,
    };
  });

  return {
    items: mapped,
    source: "supabase",
    configured: true,
    authenticated: Boolean(user),
  };
}

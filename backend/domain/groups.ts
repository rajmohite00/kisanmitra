import type { SupportedLocale } from "@frontend/lib/config/brand";
import { roundMoney } from "@backend/domain/marketplace";

export type GroupStatus = "open" | "ready" | "listed" | "closed";

export interface GroupMemberShare {
  memberId: string;
  farmerName: string;
  pledgedKg: number;
  grade: "a" | "b" | "standard";
}

export interface SellingGroup {
  id: string;
  title: string;
  cropSlug: string;
  cropNames: Record<SupportedLocale, string>;
  targetQuantityKg: number;
  targetPricePerKg: number;
  state: string;
  district: string;
  status: GroupStatus;
  members: GroupMemberShare[];
  isDemo: boolean;
}

export interface StockReservationKey {
  groupId: string;
  listingId: string;
  reservedKg: number;
}

export function calculateGroupProgress(group: SellingGroup) {
  const totalPledgedKg = roundMoney(
    group.members.reduce((sum, m) => sum + Math.max(0, m.pledgedKg), 0),
  );
  const remainingKg = roundMoney(
    Math.max(0, group.targetQuantityKg - totalPledgedKg),
  );
  const progressPct =
    group.targetQuantityKg > 0
      ? Math.min(100, Math.round((totalPledgedKg / group.targetQuantityKg) * 100))
      : 0;

  return {
    totalPledgedKg,
    remainingKg,
    progressPct,
    memberCount: group.members.length,
    isTargetMet: totalPledgedKg >= group.targetQuantityKg,
  };
}

export function validateStockReservation(params: {
  groupId: string;
  listingId: string;
  requestedKg: number;
  availableListingKg: number;
  existingReservations: StockReservationKey[];
}): { ok: true } | { ok: false; code: "DUPLICATE" | "INVALID_QTY" | "EXCEEDS_STOCK"; message: string } {
  if (!Number.isFinite(params.requestedKg) || params.requestedKg <= 0) {
    return {
      ok: false,
      code: "INVALID_QTY",
      message: "Reserved quantity must be greater than 0 kg.",
    };
  }

  const duplicate = params.existingReservations.some(
    (r) => r.groupId === params.groupId && r.listingId === params.listingId,
  );
  if (duplicate) {
    return {
      ok: false,
      code: "DUPLICATE",
      message: "This listing already has a reservation in this group.",
    };
  }

  const alreadyReservedForListing = params.existingReservations
    .filter((r) => r.listingId === params.listingId)
    .reduce((sum, r) => sum + r.reservedKg, 0);

  if (alreadyReservedForListing + params.requestedKg > params.availableListingKg) {
    return {
      ok: false,
      code: "EXCEEDS_STOCK",
      message: "Requested quantity exceeds remaining available stock.",
    };
  }

  return { ok: true };
}

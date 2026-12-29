import { roundMoney } from "@backend/domain/marketplace";
import type { GroupMemberShare } from "@backend/domain/groups";

export interface MemberPayout {
  memberId: string;
  farmerName: string;
  pledgedKg: number;
  sharePct: number;
  grossShareInr: number;
  costShareInr: number;
  netShareInr: number;
}

export interface GroupRevenueBreakdown {
  totalKg: number;
  grossTotalInr: number;
  sharedCostsInr: number;
  netTotalInr: number;
  payouts: MemberPayout[];
}

/**
 * Calculates proportional estimated revenue per group member.
 * Reconciles rounding remainder on the largest contributor so net shares
 * sum exactly to netTotalInr.
 */
export function calculateGroupRevenueDistribution(params: {
  members: GroupMemberShare[];
  salePricePerKg: number;
  sharedCostsInr?: number;
}): GroupRevenueBreakdown {
  const safePrice =
    Number.isFinite(params.salePricePerKg) && params.salePricePerKg > 0
      ? params.salePricePerKg
      : 0;
  const safeCosts =
    Number.isFinite(params.sharedCostsInr) && (params.sharedCostsInr ?? 0) > 0
      ? roundMoney(params.sharedCostsInr ?? 0)
      : 0;

  const validMembers = params.members.filter((m) => m.pledgedKg > 0);
  const totalKg = roundMoney(
    validMembers.reduce((sum, m) => sum + m.pledgedKg, 0),
  );

  if (validMembers.length === 0 || totalKg <= 0) {
    return {
      totalKg: 0,
      grossTotalInr: 0,
      sharedCostsInr: safeCosts,
      netTotalInr: 0,
      payouts: [],
    };
  }

  const grossTotalInr = roundMoney(totalKg * safePrice);
  const netTotalInr = roundMoney(Math.max(0, grossTotalInr - safeCosts));

  const payouts: MemberPayout[] = validMembers.map((member) => {
    const ratio = member.pledgedKg / totalKg;
    return {
      memberId: member.memberId,
      farmerName: member.farmerName,
      pledgedKg: member.pledgedKg,
      sharePct: Math.round(ratio * 1000) / 10,
      grossShareInr: roundMoney(grossTotalInr * ratio),
      costShareInr: roundMoney(Math.min(grossTotalInr, safeCosts) * ratio),
      netShareInr: roundMoney(netTotalInr * ratio),
    };
  });

  // Reconcile rounding difference (usually ±0.01) on largest contributor
  const sumNet = roundMoney(
    payouts.reduce((sum, p) => sum + p.netShareInr, 0),
  );
  const diff = roundMoney(netTotalInr - sumNet);
  if (diff !== 0 && payouts.length > 0) {
    let maxIdx = 0;
    for (let i = 1; i < payouts.length; i++) {
      if (payouts[i]!.pledgedKg > payouts[maxIdx]!.pledgedKg) {
        maxIdx = i;
      }
    }
    payouts[maxIdx] = {
      ...payouts[maxIdx]!,
      netShareInr: roundMoney(payouts[maxIdx]!.netShareInr + diff),
    };
  }

  return {
    totalKg,
    grossTotalInr,
    sharedCostsInr: safeCosts,
    netTotalInr,
    payouts,
  };
}

import type { SupportedLocale } from "@frontend/lib/config/brand";
import { KG_PER_QUINTAL, roundMoney } from "@backend/domain/marketplace";

export interface MandiObservation {
  id: string;
  cropSlug: string;
  cropNames: Record<SupportedLocale, string>;
  variety: string;
  state: string;
  district: string;
  market: string;
  sourceDate: string; // YYYY-MM-DD
  minPricePerQuintal: number;
  maxPricePerQuintal: number;
  modalPricePerQuintal: number;
  isDemo: boolean;
  sourceLabel: string;
}

export type RateComparisonStatus = "below" | "near" | "above" | "no_data";

export interface RateComparison {
  status: RateComparisonStatus;
  deltaPct: number | null;
  referenceModalPerQuintal: number | null;
  market: string | null;
  sourceDate: string | null;
  isDemo: boolean;
}

export function validateMandiObservation(obs: {
  minPricePerQuintal: number;
  maxPricePerQuintal: number;
  modalPricePerQuintal: number;
  sourceDate: string;
}): { ok: true } | { ok: false; message: string } {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(obs.sourceDate)) {
    return { ok: false, message: "Invalid source date format (expected YYYY-MM-DD)." };
  }
  if (
    !Number.isFinite(obs.minPricePerQuintal) ||
    !Number.isFinite(obs.modalPricePerQuintal) ||
    !Number.isFinite(obs.maxPricePerQuintal)
  ) {
    return { ok: false, message: "Prices must be finite numbers." };
  }
  if (
    obs.minPricePerQuintal <= 0 ||
    obs.modalPricePerQuintal <= 0 ||
    obs.maxPricePerQuintal <= 0
  ) {
    return { ok: false, message: "Prices must be positive." };
  }
  if (obs.minPricePerQuintal > obs.modalPricePerQuintal) {
    return { ok: false, message: "Minimum price cannot exceed modal price." };
  }
  if (obs.modalPricePerQuintal > obs.maxPricePerQuintal) {
    return { ok: false, message: "Modal price cannot exceed maximum price." };
  }
  return { ok: true };
}

export function compareAskingWithMandi(
  askingPricePerKg: number,
  reference: MandiObservation | null,
): RateComparison {
  if (!reference || !Number.isFinite(askingPricePerKg) || askingPricePerKg <= 0) {
    return {
      status: "no_data",
      deltaPct: null,
      referenceModalPerQuintal: null,
      market: null,
      sourceDate: null,
      isDemo: false,
    };
  }

  const askingPerQuintal = roundMoney(askingPricePerKg * KG_PER_QUINTAL);
  const deltaPct =
    Math.round(
      ((askingPerQuintal - reference.modalPricePerQuintal) /
        reference.modalPricePerQuintal) *
        1000,
    ) / 10;

  const status: RateComparisonStatus =
    Math.abs(deltaPct) <= 5 ? "near" : deltaPct < -5 ? "below" : "above";

  return {
    status,
    deltaPct,
    referenceModalPerQuintal: reference.modalPricePerQuintal,
    market: reference.market,
    sourceDate: reference.sourceDate,
    isDemo: reference.isDemo,
  };
}

export function computePriorObservedChange(
  sortedAsc: MandiObservation[],
): { diff: number; isConsecutiveDay: boolean; priorDate: string } | null {
  if (sortedAsc.length < 2) return null;
  const latest = sortedAsc[sortedAsc.length - 1]!;
  const previous = sortedAsc[sortedAsc.length - 2]!;
  const dayDiffMs =
    new Date(`${latest.sourceDate}T00:00:00Z`).getTime() -
    new Date(`${previous.sourceDate}T00:00:00Z`).getTime();
  const isConsecutiveDay = Math.round(dayDiffMs / 86_400_000) === 1;

  return {
    diff: roundMoney(latest.modalPricePerQuintal - previous.modalPricePerQuintal),
    isConsecutiveDay,
    priorDate: previous.sourceDate,
  };
}

// Only compare the same crop, market, variety and data source.
export function mandiSeriesKey(row: MandiObservation) {
  return JSON.stringify([row.cropSlug, row.state, row.district, row.market, row.variety, row.isDemo]);
}

export function mandiHistory(rows: MandiObservation[], key: string, days: 7 | 30) {
  const byDate = new Map<string, MandiObservation>();
  for (const row of rows) {
    if (mandiSeriesKey(row) === key) byDate.set(row.sourceDate, row);
  }
  const sorted = [...byDate.values()].sort((a, b) => a.sourceDate.localeCompare(b.sourceDate));
  const latest = sorted.at(-1);
  if (!latest) return [];
  const cutoff = Date.parse(latest.sourceDate) - (days - 1) * 86400000;
  return sorted.filter(row => Date.parse(row.sourceDate) >= cutoff);
}

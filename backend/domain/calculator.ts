import { KG_PER_QUINTAL, roundMoney } from "@backend/domain/marketplace";

export interface SellingScenarioInput {
  id: string;
  label: string;
  quantityQuintal: number;
  pricePerQuintal: number;
  transportCost: number;
  loadingCost: number;
  commissionPct: number;
  otherCost: number;
}

export interface SellingScenarioResult {
  id: string;
  label: string;
  grossRevenue: number;
  commissionAmount: number;
  totalCosts: number;
  netProfit: number;
  effectivePerQuintal: number;
  effectivePerKg: number;
}

export function calculateSellingScenario(
  input: SellingScenarioInput,
): SellingScenarioResult {
  const qty = Math.max(0, Number.isFinite(input.quantityQuintal) ? input.quantityQuintal : 0);
  const price = Math.max(0, Number.isFinite(input.pricePerQuintal) ? input.pricePerQuintal : 0);
  const transport = Math.max(0, Number.isFinite(input.transportCost) ? input.transportCost : 0);
  const loading = Math.max(0, Number.isFinite(input.loadingCost) ? input.loadingCost : 0);
  const commissionPct = Math.max(
    0,
    Math.min(50, Number.isFinite(input.commissionPct) ? input.commissionPct : 0),
  );
  const other = Math.max(0, Number.isFinite(input.otherCost) ? input.otherCost : 0);

  const grossRevenue = roundMoney(qty * price);
  const commissionAmount = roundMoney((grossRevenue * commissionPct) / 100);
  const totalCosts = roundMoney(transport + loading + commissionAmount + other);
  const netProfit = roundMoney(grossRevenue - totalCosts);
  const effectivePerQuintal = qty > 0 ? roundMoney(netProfit / qty) : 0;
  const effectivePerKg =
    qty > 0 ? roundMoney(netProfit / (qty * KG_PER_QUINTAL)) : 0;

  return {
    id: input.id,
    label: input.label,
    grossRevenue,
    commissionAmount,
    totalCosts,
    netProfit,
    effectivePerQuintal,
    effectivePerKg,
  };
}

export function compareSellingScenarios(inputs: SellingScenarioInput[]) {
  const results = inputs
    .map(calculateSellingScenario)
    .sort((a, b) => b.netProfit - a.netProfit);

  const best = results[0] ?? null;
  const second = results[1] ?? null;
  const extraGain =
    best && second ? roundMoney(best.netProfit - second.netProfit) : 0;

  return {
    results,
    bestOptionId: best?.id ?? null,
    extraGainVsSecond: extraGain,
  };
}

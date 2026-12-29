"use client";

import { useState } from "react";
import { Calculator } from "lucide-react";
import { Card, CardDescription, CardTitle } from "@frontend/components/ui/card";
import { Input } from "@frontend/components/ui/input";
import { useI18n } from "@frontend/i18n/provider";
import {
  formatInr,
  KG_PER_QUINTAL,
  priceFromPerKg,
} from "@backend/domain/marketplace";
import type { SellingGroup } from "@backend/domain/groups";
import { calculateGroupRevenueDistribution } from "@backend/domain/revenue";

export function GroupRevenueCard({ groups }: { groups: SellingGroup[] }) {
  const { locale, dict } = useI18n();
  const [selectedGroupId, setSelectedGroupId] = useState(groups[0]?.id ?? "");
  const selectedGroup =
    groups.find((g) => g.id === selectedGroupId) ?? groups[0];

  const [pricePerQuintal, setPricePerQuintal] = useState(
    selectedGroup
      ? String(priceFromPerKg(selectedGroup.targetPricePerKg, "quintal"))
      : "2600",
  );
  const [sharedCosts, setSharedCosts] = useState("1500");

  if (!selectedGroup) return null;

  const pricePerKg = Number(pricePerQuintal) / KG_PER_QUINTAL;
  const breakdown = calculateGroupRevenueDistribution({
    members: selectedGroup.members,
    salePricePerKg: Number.isFinite(pricePerKg) ? pricePerKg : 0,
    sharedCostsInr: Number(sharedCosts) || 0,
  });

  function handleGroupChange(nextId: string) {
    setSelectedGroupId(nextId);
    const next = groups.find((g) => g.id === nextId);
    if (next) {
      setPricePerQuintal(
        String(priceFromPerKg(next.targetPricePerKg, "quintal")),
      );
    }
  }

  return (
    <Card className="mt-8 space-y-5">
      <div className="flex items-start gap-3">
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"
          aria-hidden="true"
        >
          <Calculator className="h-5 w-5" />
        </div>
        <div>
          <CardTitle className="text-xl">{dict.groups.revenueTitle}</CardTitle>
          <CardDescription className="mt-1">
            {dict.groups.revenueSubtitle}
          </CardDescription>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="rev-group"
            className="text-sm font-medium text-foreground"
          >
            {dict.groups.selectGroup}
          </label>
          <select
            id="rev-group"
            value={selectedGroup.id}
            onChange={(e) => handleGroupChange(e.target.value)}
            className="min-h-[46px] rounded-xl border border-border bg-surface px-3 py-2 text-sm text-foreground"
          >
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.title}
              </option>
            ))}
          </select>
        </div>

        <Input
          id="rev-price"
          type="number"
          min="0"
          step="1"
          label={dict.groups.salePriceQuintal}
          value={pricePerQuintal}
          onChange={(e) => setPricePerQuintal(e.target.value)}
        />

        <Input
          id="rev-costs"
          type="number"
          min="0"
          step="1"
          label={dict.groups.sharedCosts}
          value={sharedCosts}
          onChange={(e) => setSharedCosts(e.target.value)}
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-border bg-background p-4">
          <p className="text-xs font-medium text-muted">{dict.groups.grossTotal}</p>
          <p className="mt-1 text-xl font-bold text-foreground">
            {formatInr(breakdown.grossTotalInr, locale)}
          </p>
        </div>
        <div className="rounded-xl border border-primary/25 bg-primary/5 p-4">
          <p className="text-xs font-medium text-primary">{dict.groups.netTotal}</p>
          <p className="mt-1 text-xl font-bold text-primary">
            {formatInr(breakdown.netTotalInr, locale)}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border text-xs uppercase text-muted">
            <tr>
              <th className="py-2 pr-3">{dict.groups.colFarmer}</th>
              <th className="py-2 pr-3">{dict.groups.colShare}</th>
              <th className="py-2 text-right">{dict.groups.colPayout}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {breakdown.payouts.map((p) => (
              <tr key={p.memberId}>
                <td className="py-2.5 pr-3 font-medium text-foreground">
                  {p.farmerName}
                </td>
                <td className="py-2.5 pr-3 text-muted">{p.sharePct}%</td>
                <td className="py-2.5 text-right font-semibold text-primary">
                  {formatInr(p.netShareInr, locale)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

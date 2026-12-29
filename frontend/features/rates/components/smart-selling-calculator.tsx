"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Calculator, Trophy } from "lucide-react";
import { Badge } from "@frontend/components/ui/badge";
import { buttonClasses } from "@frontend/components/ui/button";
import { Card, CardDescription, CardTitle } from "@frontend/components/ui/card";
import { Input } from "@frontend/components/ui/input";
import { useI18n } from "@frontend/i18n/provider";
import { formatInr } from "@backend/domain/marketplace";
import { compareSellingScenarios } from "@backend/domain/calculator";

interface EditableOption {
  id: string;
  pricePerQuintal: string;
  transportCost: string;
  loadingCost: string;
  commissionPct: string;
  otherCost: string;
}

const DEFAULT_OPTIONS: EditableOption[] = [
  {
    id: "direct",
    pricePerQuintal: "2500",
    transportCost: "0",
    loadingCost: "0",
    commissionPct: "0",
    otherCost: "0",
  },
  {
    id: "local",
    pricePerQuintal: "2600",
    transportCost: "900",
    loadingCost: "300",
    commissionPct: "1.5",
    otherCost: "150",
  },
  {
    id: "distant",
    pricePerQuintal: "2720",
    transportCost: "2400",
    loadingCost: "450",
    commissionPct: "2",
    otherCost: "300",
  },
];

export function SmartSellingCalculator() {
  const { locale, dict } = useI18n();
  const [quantity, setQuantity] = useState("10");
  const [options, setOptions] = useState<EditableOption[]>(DEFAULT_OPTIONS);

  const labelFor = (id: string) =>
    id === "direct"
      ? dict.calculator.optionDirect
      : id === "local"
        ? dict.calculator.optionLocal
        : dict.calculator.optionDistant;

  function updateOption(
    id: string,
    field: keyof Omit<EditableOption, "id">,
    value: string,
  ) {
    setOptions((prev) =>
      prev.map((opt) => (opt.id === id ? { ...opt, [field]: value } : opt)),
    );
  }

  const comparison = compareSellingScenarios(
    options.map((o) => ({
      id: o.id,
      label: labelFor(o.id),
      quantityQuintal: Number(quantity) || 0,
      pricePerQuintal: Number(o.pricePerQuintal) || 0,
      transportCost: Number(o.transportCost) || 0,
      loadingCost: Number(o.loadingCost) || 0,
      commissionPct: Number(o.commissionPct) || 0,
      otherCost: Number(o.otherCost) || 0,
    })),
  );

  const resultById = new Map(comparison.results.map((r) => [r.id, r]));

  return (
    <div className="space-y-6">
      <Link
        href="/rates"
        className={buttonClasses({ variant: "ghost", className: "-ml-2" })}
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {dict.calculator.backToRates}
      </Link>

      <div className="flex items-start gap-3">
        <div
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"
          aria-hidden="true"
        >
          <Calculator className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {dict.calculator.title}
          </h1>
          <p className="mt-1.5 text-base text-muted">{dict.calculator.subtitle}</p>
        </div>
      </div>

      <Card className="max-w-xs">
        <Input
          id="calc-qty"
          type="number"
          min="0.1"
          step="0.5"
          label={dict.calculator.quantityLabel}
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
        />
      </Card>

      {comparison.bestOptionId && comparison.extraGainVsSecond > 0 ? (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-primary/30 bg-primary/10 p-4 text-sm text-foreground">
          <Trophy className="h-5 w-5 text-primary" aria-hidden="true" />
          <span>
            <strong>{labelFor(comparison.bestOptionId)}</strong> —{" "}
            {dict.calculator.advantageLabel}:{" "}
            <strong className="text-primary">
              +{formatInr(comparison.extraGainVsSecond, locale)}
            </strong>
          </span>
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-3">
        {options.map((opt) => {
          const res = resultById.get(opt.id)!;
          const isBest = comparison.bestOptionId === opt.id;

          return (
            <Card
              key={opt.id}
              className={`flex flex-col justify-between space-y-4 ${
                isBest ? "border-primary ring-1 ring-primary/30" : ""
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-lg">{labelFor(opt.id)}</CardTitle>
                  {isBest ? (
                    <Badge variant="primary">{dict.calculator.bestBadge}</Badge>
                  ) : null}
                </div>

                <Input
                  id={`calc-price-${opt.id}`}
                  type="number"
                  min="0"
                  label={dict.calculator.priceLabel}
                  value={opt.pricePerQuintal}
                  onChange={(e) => updateOption(opt.id, "pricePerQuintal", e.target.value)}
                />
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    id={`calc-transport-${opt.id}`}
                    type="number"
                    min="0"
                    label={dict.calculator.transportLabel}
                    value={opt.transportCost}
                    onChange={(e) => updateOption(opt.id, "transportCost", e.target.value)}
                  />
                  <Input
                    id={`calc-loading-${opt.id}`}
                    type="number"
                    min="0"
                    label={dict.calculator.loadingLabel}
                    value={opt.loadingCost}
                    onChange={(e) => updateOption(opt.id, "loadingCost", e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    id={`calc-comm-${opt.id}`}
                    type="number"
                    min="0"
                    max="50"
                    step="0.5"
                    label={dict.calculator.commissionLabel}
                    value={opt.commissionPct}
                    onChange={(e) => updateOption(opt.id, "commissionPct", e.target.value)}
                  />
                  <Input
                    id={`calc-other-${opt.id}`}
                    type="number"
                    min="0"
                    label={dict.calculator.otherLabel}
                    value={opt.otherCost}
                    onChange={(e) => updateOption(opt.id, "otherCost", e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1.5 border-t border-border pt-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted">{dict.calculator.grossLabel}</span>
                  <span>{formatInr(res.grossRevenue, locale)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">{dict.calculator.costsLabel}</span>
                  <span className="text-danger">-{formatInr(res.totalCosts, locale)}</span>
                </div>
                <div className="flex justify-between border-t border-border/70 pt-2 text-base font-bold">
                  <span>{dict.calculator.netLabel}</span>
                  <span className="text-primary">{formatInr(res.netProfit, locale)}</span>
                </div>
                <CardDescription className="text-xs">
                  {dict.calculator.effectiveLabel}:{" "}
                  {formatInr(res.effectivePerQuintal, locale)}/{dict.market.unitQuintal} (
                  {formatInr(res.effectivePerKg, locale)}/{dict.market.unitKg})
                </CardDescription>
              </div>
            </Card>
          );
        })}
      </div>

      <p className="text-xs text-muted">{dict.calculator.disclaimer}</p>
    </div>
  );
}

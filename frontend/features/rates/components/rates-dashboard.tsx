"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AlertTriangle, Calculator, ExternalLink } from "lucide-react";
import { Badge } from "@frontend/components/ui/badge";
import { Button, buttonClasses } from "@frontend/components/ui/button";
import { Card, CardTitle } from "@frontend/components/ui/card";
import { LoadingSkeleton } from "@frontend/components/ui/states";
import { useI18n } from "@frontend/i18n/provider";
import { formatInr } from "@backend/domain/marketplace";
import {
  computePriorObservedChange,
  type MandiObservation,
} from "@backend/domain/mandi";

const LazyRatesTrendChart = dynamic(
  () => import("@frontend/features/rates/components/rates-trend-chart"),
  {
    ssr: false,
    loading: () => <LoadingSkeleton label="Loading chart..." lines={4} />,
  },
);

export function RatesDashboard({
  observations,
  source,
}: {
  observations: MandiObservation[];
  source: "demo" | "agmarknet";
}) {
  const { locale, dict } = useI18n();

  const crops = useMemo(() => {
    const map = new Map<string, MandiObservation["cropNames"]>();
    for (const o of observations) {
      if (!map.has(o.cropSlug)) map.set(o.cropSlug, o.cropNames);
    }
    return Array.from(map.entries()).map(([slug, names]) => ({ slug, names }));
  }, [observations]);

  const [selectedCrop, setSelectedCrop] = useState(crops[0]?.slug ?? "onion");
  const [rangeDays, setRangeDays] = useState<7 | 30>(30);

  const filtered = useMemo(() => {
    const byCrop = observations
      .filter((o) => o.cropSlug === selectedCrop)
      .sort((a, b) => a.sourceDate.localeCompare(b.sourceDate));

    if (rangeDays === 7 && byCrop.length > 0) {
      const latest = new Date(`${byCrop[byCrop.length - 1]!.sourceDate}T00:00:00Z`).getTime();
      return byCrop.filter(
        (o) => latest - new Date(`${o.sourceDate}T00:00:00Z`).getTime() <= 7 * 86_400_000,
      );
    }
    return byCrop;
  }, [observations, selectedCrop, rangeDays]);

  const latest = filtered[filtered.length - 1] ?? null;
  const priorChange = computePriorObservedChange(filtered);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {dict.rates.title}
          </h1>
          <p className="mt-1.5 text-base text-muted">{dict.rates.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/rates/calculator"
            className={buttonClasses({ variant: "primary", size: "md" })}
          >
            <Calculator className="h-4 w-4" aria-hidden="true" />
            {dict.calculator.openButton}
          </Link>
          <a
            href="https://enam.gov.in/dashboard/agmarknet"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline"
          >
            {dict.rates.officialLink}
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>

      {source === "demo" ? (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-accent/50 bg-accent/15 p-4 text-sm text-foreground"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">{dict.rates.demoBannerTitle}</p>
            <p className="mt-0.5 text-foreground/85">{dict.rates.demoBannerBody}</p>
          </div>
        </div>
      ) : null}

      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
          <label htmlFor="rates-crop" className="text-sm font-medium text-foreground">
            {dict.rates.cropLabel}
          </label>
          <select
            id="rates-crop"
            value={selectedCrop}
            onChange={(e) => setSelectedCrop(e.target.value)}
            className="min-h-[44px] w-full rounded-xl border border-border bg-background px-4 py-2 text-sm font-medium text-foreground sm:w-auto sm:min-w-[180px]"
          >
            {crops.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.names[locale]}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex">
          <Button
            variant={rangeDays === 7 ? "primary" : "secondary"}
            size="md"
            className="w-full sm:w-auto"
            onClick={() => setRangeDays(7)}
          >
            {dict.rates.range7}
          </Button>
          <Button
            variant={rangeDays === 30 ? "primary" : "secondary"}
            size="md"
            className="w-full sm:w-auto"
            onClick={() => setRangeDays(30)}
          >
            {dict.rates.range30}
          </Button>
        </div>
      </div>

      {latest ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <p className="text-xs font-medium text-muted">
              {dict.rates.latestModal} ({latest.market}, {latest.sourceDate})
            </p>
            <div className="mt-1 flex items-center gap-2">
              <p className="text-3xl font-bold text-primary">
                {formatInr(latest.modalPricePerQuintal, locale)}
              </p>
              <span className="text-sm text-muted">/{dict.market.unitQuintal}</span>
              {latest.isDemo ? <Badge variant="accent">{dict.market.demoBadge}</Badge> : null}
            </div>
          </Card>

          <Card>
            <p className="text-xs font-medium text-muted">
              {dict.rates.priorChange}
              {priorChange ? ` (${priorChange.priorDate})` : ""}
            </p>
            <p className="mt-1 text-3xl font-bold text-foreground">
              {priorChange
                ? `${priorChange.diff >= 0 ? "+" : ""}${formatInr(priorChange.diff, locale)}`
                : "—"}
            </p>
          </Card>
        </div>
      ) : null}

      <Card className="space-y-4">
        <CardTitle>{dict.rates.title}</CardTitle>
        <LazyRatesTrendChart
          data={filtered}
          minLabel={dict.rates.minLabel}
          modalLabel={dict.rates.modalLabel}
          maxLabel={dict.rates.maxLabel}
        />
      </Card>

      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto px-4 py-4 sm:px-6">
          <table className="w-full min-w-[420px] text-left text-sm">
            <thead className="border-b border-border text-xs uppercase text-muted">
              <tr>
                <th className="whitespace-nowrap py-2 pr-3">{dict.rates.dateLabel}</th>
                <th className="whitespace-nowrap py-2 pr-3">{dict.rates.marketLabel}</th>
                <th className="whitespace-nowrap py-2 pr-3 text-right">{dict.rates.minLabel}</th>
                <th className="whitespace-nowrap py-2 pr-3 text-right">{dict.rates.modalLabel}</th>
                <th className="whitespace-nowrap py-2 text-right">{dict.rates.maxLabel}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {[...filtered].reverse().map((row) => (
                <tr key={row.id}>
                  <td className="whitespace-nowrap py-2.5 pr-3 text-foreground">{row.sourceDate}</td>
                  <td className="py-2.5 pr-3 text-muted">{row.market}</td>
                  <td className="whitespace-nowrap py-2.5 pr-3 text-right">
                    {formatInr(row.minPricePerQuintal, locale)}
                  </td>
                  <td className="whitespace-nowrap py-2.5 pr-3 text-right font-semibold text-primary">
                    {formatInr(row.modalPricePerQuintal, locale)}
                  </td>
                  <td className="whitespace-nowrap py-2.5 text-right">
                    {formatInr(row.maxPricePerQuintal, locale)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

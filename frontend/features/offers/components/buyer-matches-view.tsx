"use client";

import Link from "next/link";
import { AlertTriangle, ArrowRight, CheckCircle2, MapPin } from "lucide-react";
import { Badge } from "@frontend/components/ui/badge";
import { buttonClasses } from "@frontend/components/ui/button";
import { Card } from "@frontend/components/ui/card";
import { EmptyState } from "@frontend/components/ui/states";
import { useI18n } from "@frontend/i18n/provider";
import {
  formatInr,
  getLocalizedCropName,
  priceFromPerKg,
  quantityFromKg,
} from "@backend/domain/marketplace";
import type {
  ListingBuyerMatch,
  MatchReasonKey,
} from "@backend/domain/matching";

export function BuyerMatchesView({
  matches,
  isDemo,
}: {
  matches: ListingBuyerMatch[];
  isDemo: boolean;
}) {
  const { locale, dict } = useI18n();

  const reasonLabels: Record<MatchReasonKey, string> = {
    crop_match: dict.matching.reason_crop_match,
    same_district: dict.matching.reason_same_district,
    same_state: dict.matching.reason_same_state,
    different_state: dict.matching.reason_different_state,
    full_quantity: dict.matching.reason_full_quantity,
    partial_quantity: dict.matching.reason_partial_quantity,
    price_within_target: dict.matching.reason_price_within_target,
    price_near_target: dict.matching.reason_price_near_target,
    open_to_quotes: dict.matching.reason_open_to_quotes,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {dict.matching.title}
        </h1>
        <p className="mt-1.5 text-base text-muted">{dict.matching.subtitle}</p>
      </div>

      {isDemo ? (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-accent/50 bg-accent/15 p-4 text-sm text-foreground"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">{dict.market.demoBannerTitle}</p>
            <p className="mt-0.5 text-foreground/85">{dict.market.demoBannerBody}</p>
          </div>
        </div>
      ) : null}

      {matches.length === 0 ? (
        <EmptyState
          title={dict.matching.emptyTitle}
          description={dict.matching.emptyBody}
        />
      ) : (
        <div className="space-y-4">
          {matches.map((m) => {
            const cropName = getLocalizedCropName(m.listing, locale);
            const listingUnit =
              m.listing.displayUnit === "quintal"
                ? dict.market.unitQuintal
                : dict.market.unitKg;
            const demandUnit =
              m.demand.displayUnit === "quintal"
                ? dict.market.unitQuintal
                : dict.market.unitKg;

            const tierLabel =
              m.tier === "high"
                ? dict.matching.tierHigh
                : m.tier === "medium"
                  ? dict.matching.tierMedium
                  : dict.matching.tierLow;

            return (
              <Card key={m.id} className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant={
                        m.tier === "high"
                          ? "primary"
                          : m.tier === "medium"
                            ? "accent"
                            : "neutral"
                      }
                    >
                      {m.score}% {dict.matching.scoreLabel} • {tierLabel}
                    </Badge>
                    {m.listing.isDemo || m.demand.isDemo ? (
                      <Badge variant="accent">{dict.market.demoBadge}</Badge>
                    ) : null}
                  </div>
                  <span className="text-sm font-medium text-muted">
                    {dict.matching.coverageLabel}: {m.quantityCoveragePct}%
                  </span>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-xl border border-border bg-background p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                      {dict.matching.listingSide}
                    </p>
                    <h2 className="mt-1 text-lg font-bold text-foreground">
                      {cropName}
                    </h2>
                    <p className="text-sm font-semibold text-primary">
                      {quantityFromKg(m.listing.quantityKg, m.listing.displayUnit)}{" "}
                      {listingUnit} •{" "}
                      {formatInr(
                        priceFromPerKg(m.listing.pricePerKg, m.listing.displayUnit),
                        locale,
                      )}
                      /{listingUnit}
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
                      <MapPin className="h-4 w-4" aria-hidden="true" />
                      {m.listing.district}, {m.listing.state}
                    </p>
                  </div>

                  <div className="rounded-xl border border-border bg-background p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                      {dict.matching.demandSide}
                    </p>
                    <h3 className="mt-1 text-lg font-bold text-foreground">
                      {m.demand.buyerDisplayName}
                    </h3>
                    <p className="text-sm font-semibold text-info">
                      {quantityFromKg(m.demand.quantityKg, m.demand.displayUnit)}{" "}
                      {demandUnit} •{" "}
                      {m.demand.targetPricePerKg !== null
                        ? `${formatInr(
                            priceFromPerKg(
                              m.demand.targetPricePerKg,
                              m.demand.displayUnit,
                            ),
                            locale,
                          )}/${demandUnit}`
                        : dict.demand.openToQuotes}
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
                      <MapPin className="h-4 w-4" aria-hidden="true" />
                      {m.demand.district}, {m.demand.state}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {m.reasons.map((reason) => (
                    <span
                      key={reason}
                      className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {reasonLabels[reason]}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap gap-3 border-t border-border pt-3">
                  <Link
                    href={`/market/${m.listing.id}`}
                    className={buttonClasses({ variant: "primary", size: "md" })}
                  >
                    {dict.matching.viewListing}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/market/demand"
                    className={buttonClasses({ variant: "secondary", size: "md" })}
                  >
                    {dict.matching.viewDemand}
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

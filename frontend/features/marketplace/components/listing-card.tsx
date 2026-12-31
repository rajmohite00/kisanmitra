"use client";

import Link from "next/link";
import { Calendar, MapPin, User } from "lucide-react";
import { Badge } from "@frontend/components/ui/badge";
import { useI18n } from "@frontend/i18n/provider";
import { localizePlace, localizeState } from "@frontend/i18n/localize-geo";
import { CropVisual } from "@frontend/features/marketplace/components/crop-visual";
import {
  formatInr,
  getLocalizedCropName,
  priceFromPerKg,
  quantityFromKg,
  type PublicListing,
} from "@backend/domain/marketplace";

export function ListingCard({ listing }: { listing: PublicListing }) {
  const { locale, dict } = useI18n();

  const cropName = getLocalizedCropName(listing, locale);
  const displayQty = quantityFromKg(listing.quantityKg, listing.displayUnit);
  const displayPrice = priceFromPerKg(listing.pricePerKg, listing.displayUnit);
  const unitLabel =
    listing.displayUnit === "quintal" ? dict.market.unitQuintal : dict.market.unitKg;
  const gradeLabel =
    listing.grade === "a"
      ? dict.market.gradeA
      : listing.grade === "b"
        ? dict.market.gradeB
        : dict.market.gradeStandard;

  return (
    <Link
      href={`/market/${listing.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-colors hover:border-primary/40"
    >
      <div className="relative">
        <CropVisual
          cropSlug={listing.cropSlug}
          cropName={listing.customCropName ?? listing.cropNames.en}
          category={listing.cropCategory}
          imageUrl={listing.imageUrl}
          className="h-36 w-full"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {listing.isDemo ? (
            <Badge variant="accent" className="shadow-sm">
              {dict.market.demoBadge}
            </Badge>
          ) : null}
          <span className="inline-flex items-center rounded-full border border-primary/15 bg-surface/95 px-2.5 py-0.5 text-xs font-semibold text-primary shadow-sm backdrop-blur-xs">
            {dict.market.statusActive}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold leading-snug text-foreground group-hover:text-primary">
              {cropName}
            </h2>
            {listing.variety ? (
              <p className="text-sm text-muted">{listing.variety}</p>
            ) : null}
          </div>
          <Badge variant="neutral">{gradeLabel}</Badge>
        </div>

        <div className="mt-4">
          <p className="text-xl font-bold text-primary">
            {formatInr(displayPrice, locale)}
            <span className="text-sm font-medium text-muted">/{unitLabel}</span>
          </p>
          <p className="mt-0.5 text-sm font-medium text-foreground">
            {displayQty} {unitLabel} {dict.market.availableLabel}
          </p>
        </div>

        <div className="mt-4 space-y-1.5 border-t border-border/70 pt-3 text-sm text-muted">
          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <span>
              {localizePlace(listing.district, locale)},{" "}
              {localizeState(listing.state, locale)}
            </span>
          </p>
          <p className="flex items-center gap-2">
            <User className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{listing.farmerDisplayName === "Farmer" ? dict.contact.farmer : listing.farmerDisplayName}</span>
          </p>
          {listing.harvestDate ? (
            <p className="flex items-center gap-2">
              <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{listing.harvestDate}</span>
            </p>
          ) : null}
        </div>
      </div>
    </Link>
  );
}

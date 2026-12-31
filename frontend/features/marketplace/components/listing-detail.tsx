"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  MapPin,
  TrendingUp,
  User,
} from "lucide-react";
import { Badge } from "@frontend/components/ui/badge";
import { buttonClasses } from "@frontend/components/ui/button";
import { Card, CardDescription, CardTitle } from "@frontend/components/ui/card";
import { useI18n } from "@frontend/i18n/provider";
import { localizePlace, localizeState } from "@frontend/i18n/localize-geo";
import { CropVisual } from "@frontend/features/marketplace/components/crop-visual";
import { ShareWhatsAppButton } from "@frontend/components/ui/share-whatsapp-button";
import { FarmerContact } from "./contact";
import type { MandiObservation } from "@backend/domain/mandi";
import { compareAskingWithMandi } from "@backend/domain/mandi";
import { OfferForm } from "@frontend/features/offers/components/offer-form";
import { ReportButton } from "@frontend/features/offers/components/report-button";
import {
  formatInr,
  getLocalizedCropName,
  priceFromPerKg,
  quantityFromKg,
  type PublicListing,
} from "@backend/domain/marketplace";

export function ListingDetail({ listing, rate }: { listing: PublicListing; rate?: MandiObservation }) {
  const comparison = compareAskingWithMandi(listing.pricePerKg, rate ?? null);
  const { locale, dict } = useI18n();

  const cropName = getLocalizedCropName(listing, locale);
  const displayQty = quantityFromKg(listing.quantityKg, listing.displayUnit);
  const displayPrice = priceFromPerKg(listing.pricePerKg, listing.displayUnit);
  const altUnit = listing.displayUnit === "quintal" ? "kg" : "quintal";
  const altQty = quantityFromKg(listing.quantityKg, altUnit);
  const altPrice = priceFromPerKg(listing.pricePerKg, altUnit);

  const unitLabel =
    listing.displayUnit === "quintal" ? dict.market.unitQuintal : dict.market.unitKg;
  const altUnitLabel =
    altUnit === "quintal" ? dict.market.unitQuintal : dict.market.unitKg;

  const gradeLabel =
    listing.grade === "a"
      ? dict.market.gradeA
      : listing.grade === "b"
        ? dict.market.gradeB
        : dict.market.gradeStandard;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <Link
        href="/market"
        className={buttonClasses({ variant: "ghost", className: "mb-5 -ml-2" })}
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {dict.market.backToMarket}
      </Link>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-3xl border border-border bg-surface">
            <CropVisual
              cropSlug={listing.cropSlug}
              cropName={listing.customCropName ?? listing.cropNames.en}
              category={listing.cropCategory}
              imageUrl={listing.imageUrl}
              className="h-64 w-full sm:h-80"
              iconSize="lg"
            />
          </div>
        </div>

        <div className="space-y-5 lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2">
            {listing.isDemo ? (
              <Badge variant="accent">{dict.market.demoBadge}</Badge>
            ) : null}
            <Badge variant="primary">{dict.market.statusActive}</Badge>
            <Badge variant="neutral">{gradeLabel}</Badge>
          </div>

          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {cropName}
            </h1>
            {listing.variety ? (
              <p className="mt-1 text-lg text-muted">{listing.variety}</p>
            ) : null}
          </div>

          <Card className="bg-surface">
            <p className="text-3xl font-bold text-primary">
              {formatInr(displayPrice, locale)}
              <span className="text-base font-medium text-muted">/{unitLabel}</span>
            </p>
            <p className="mt-1 text-base font-semibold text-foreground">
              {displayQty} {unitLabel} {dict.market.availableLabel}
            </p>
            <p className="mt-2 text-sm text-muted">
              {dict.market.priceBreakdown}: {formatInr(altPrice, locale)}/{altUnitLabel} ({altQty}{" "}
              {altUnitLabel})
            </p>
          </Card>

          <Card className="space-y-3">
            <p className="flex items-center gap-2.5 text-sm text-foreground sm:text-base">
              <MapPin className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
              <span>
                <strong>{dict.market.locationLabel}:</strong>{" "}
                {localizePlace(listing.district, locale)},{" "}
                {localizeState(listing.state, locale)}
              </span>
            </p>
            <p className="flex items-center gap-2.5 text-sm text-foreground sm:text-base">
              <User className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
              <span>
                <strong>{dict.market.sellerLabel}:</strong> {listing.farmerDisplayName === "Farmer" ? dict.contact.farmer : listing.farmerDisplayName}
              </span>
            </p>
            <p className="text-sm">{dict.contact.total} · <strong>{formatInr(listing.quantityKg * listing.pricePerKg, locale)}</strong></p>
            {!listing.isDemo && (listing.contactConsent ?
              <FarmerContact key={listing.id} id={listing.id} summary={`${cropName} · ${displayQty} ${unitLabel} · ${formatInr(displayPrice,locale)}/${unitLabel}`}/> :
              <p className="text-sm text-muted">{dict.contact.unavailable}</p>)}
            {listing.harvestDate ? (
              <p className="flex items-center gap-2.5 text-sm text-foreground sm:text-base">
                <Calendar className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                <span>
                  <strong>{dict.market.harvestLabel}:</strong> {listing.harvestDate}
                </span>
              </p>
            ) : null}
          </Card>

          {listing.description ? (
            <Card>
              <CardTitle>{dict.market.descriptionHeading}</CardTitle>
              <CardDescription className="mt-2 text-foreground/90">
                {listing.description}
              </CardDescription>
            </Card>
          ) : null}

          <Card className="border-info/25 bg-info/5">
            <div className="flex items-start gap-3">
              <TrendingUp className="mt-0.5 h-5 w-5 shrink-0 text-info" aria-hidden="true" />
              <div>
                <CardTitle className="text-base">
                  {dict.market.referenceRateTitle}
                </CardTitle>
                <CardDescription className="mt-1">
                  {rate ? <>
                    {rate.isDemo && <strong>{dict.market.demoBadge} · </strong>}
                    {localizePlace(rate.market, locale)} · {rate.sourceDate}{!rate.isDemo && ` · ${rate.sourceLabel}`}<br/>
                    {dict.rates.latestModal} · {formatInr(rate.modalPricePerQuintal, locale)}/{dict.market.unitQuintal}
                    {" · "}{dict.contact.difference} {Number(comparison.deltaPct)>0 ? "+" : ""}{comparison.deltaPct}%
                  </> : dict.market.referenceRateEmpty}
                  <Link className="mt-2 block font-semibold text-primary underline" href={`/rates?crop=${encodeURIComponent(listing.cropSlug)}`}>{dict.rates.title}</Link>
                </CardDescription>
              </div>
            </div>
          </Card>

          <OfferForm
            listingId={listing.id}
            defaultUnit={listing.displayUnit}
            isDemo={listing.isDemo}
          />

          <div className="flex flex-wrap items-center gap-3">
            <ShareWhatsAppButton
              message={`${cropName} — ${formatInr(displayPrice, locale)}/${unitLabel} (${displayQty} ${unitLabel}) · ${localizePlace(listing.district, locale)}, ${localizeState(listing.state, locale)}\nhttps://kisanmitra12-eta.vercel.app/market/${listing.id}`}
            />
            <ReportButton targetType="listing" targetId={listing.id} />
          </div>
        </div>
      </div>
    </div>
  );
}

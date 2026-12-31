"use client";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { useI18n } from "@frontend/i18n/provider";
import { localizePlace } from "@frontend/i18n/localize-geo";
import { CropVisual } from "@frontend/features/marketplace/components/crop-visual";
import {
  formatInr,
  getLocalizedCropName,
  quantityFromKg,
  priceFromPerKg,
  type PublicListing,
} from "@backend/domain/marketplace";

export function Harvest({
  listings,
  source,
}: {
  listings: PublicListing[];
  source: string;
}) {
  const { dict, locale } = useI18n();
  const copy = {
    en: [
      "Crops for sale",
      "View market",
      "Sample listings",
      "No crops listed yet. List your crop.",
    ],
    hi: [
      "बिक्री के लिए फसलें",
      "बाज़ार देखें",
      "नमूने",
      "अभी कोई फसल नहीं है। अपनी फसल बेचें।",
    ],
    mr: [
      "विक्रीसाठी पिके",
      "बाजार पाहा",
      "नमुने",
      "सध्या पिके उपलब्ध नाहीत. तुमचे पीक विका.",
    ],
  }[locale];
  return (
    <section>
      <div className="farm-title">
        <h2>{copy[0]}</h2>
        <Link href="/market">
          {copy[1]}
          <ArrowRight size={16} />
        </Link>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {listings.map((row) => {
          const unit =
            row.displayUnit === "kg"
              ? dict.market.unitKg
              : dict.market.unitQuintal;
          return (
            <Link
              className="farm-listing"
              href={"/market/" + row.id}
              key={row.id}
            >
              <CropVisual
                cropSlug={row.cropSlug}
                cropName={row.customCropName ?? row.cropNames.en}
                category={row.cropCategory}
                imageUrl={row.imageUrl}
                className="h-full w-28 md:h-40 md:w-full"
              />
              <div className="grow space-y-1 p-4">
                <div className="flex flex-wrap justify-between gap-1">
                  <b>{getLocalizedCropName(row, locale)}</b>
                  <strong className="text-primary">
                    {formatInr(
                      priceFromPerKg(row.pricePerKg, row.displayUnit),
                      locale,
                    )}{" "}
                    / {unit}
                  </strong>
                </div>
                <p className="flex flex-wrap items-center gap-1 text-sm text-muted">
                  <MapPin size={14} />
                  {localizePlace(row.district, locale)} ·{" "}
                  {quantityFromKg(row.quantityKg, row.displayUnit)} {unit}
                </p>
                {(row.isDemo || source === "demo") && (
                  <small className="sample">{copy[2]}</small>
                )}
              </div>
            </Link>
          );
        })}
        {!listings.length && (
          <Link
            href="/sell"
            className="rounded-xl border border-border bg-white p-5 text-primary"
          >
            {copy[3]}
          </Link>
        )}
      </div>
    </section>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CloudSun,
  MapPin,
  Sprout,
  Stethoscope,
  TrendingUp,
} from "lucide-react";
import { useI18n } from "@frontend/i18n/provider";
import { CropVisual } from "@frontend/features/marketplace/components/crop-visual";
import {
  formatInr,
  getLocalizedCropName,
  priceFromPerKg,
  type PublicListing,
} from "@backend/domain/marketplace";

const HOME_COPY = {
  en: {
    heroLine1: "Your harvest.",
    heroLine2: "Your price.",
    heroSubtitle: "Sell directly to buyers near you.",
    sellCta: "Sell Crop",
    browseCta: "Browse Crops",
    heroAlt: "Indian farmer standing in a sunlit green farm field",
    utilWeatherTitle: "Weather",
    utilWeatherSub: "Local 7-day forecast",
    utilRatesTitle: "Mandi Rates",
    utilRatesSub: "Daily market prices",
    utilDoctorTitle: "Crop Doctor",
    utilDoctorSub: "Check crop photos",
    utilGuidesTitle: "Crop Guides",
    utilGuidesSub: "Practical care tips",
    freshHeading: "Fresh from the farm",
    freshSub: "Direct listings from farmers across India.",
    viewMarket: "View Market",
    emptyTitle: "No active listings yet",
    emptyBody: "Be the first to list your harvest for nearby buyers.",
    demoBadge: "DEMO",
  },
  hi: {
    heroLine1: "आपकी फसल।",
    heroLine2: "आपका भाव।",
    heroSubtitle: "अपने नज़दीकी खरीदारों को सीधे बेचें।",
    sellCta: "फसल बेचें",
    browseCta: "फसलें देखें",
    heroAlt: "हरे-भरे खेत में धूप के बीच खड़े भारतीय किसान",
    utilWeatherTitle: "मौसम",
    utilWeatherSub: "7-दिन का पूर्वानुमान",
    utilRatesTitle: "मंडी भाव",
    utilRatesSub: "दैनिक बाज़ार भाव",
    utilDoctorTitle: "क्रॉप डॉक्टर",
    utilDoctorSub: "फसल फोटो जाँचें",
    utilGuidesTitle: "फसल मार्गदर्शिका",
    utilGuidesSub: "उपयोगी देखभाल सलाह",
    freshHeading: "खेत से ताज़ा",
    freshSub: "देश भर के किसानों की सीधी लिस्टिंग।",
    viewMarket: "बाज़ार देखें",
    emptyTitle: "अभी कोई सक्रिय लिस्टिंग नहीं है",
    emptyBody: "नज़दीकी खरीदारों के लिए अपनी पहली फसल दर्ज करें।",
    demoBadge: "डेमो",
  },
  mr: {
    heroLine1: "तुमचे पीक.",
    heroLine2: "तुमचा भाव.",
    heroSubtitle: "जवळच्या खरेदीदारांना थेट विका.",
    sellCta: "पीक विका",
    browseCta: "पिके पाहा",
    heroAlt: "हिरव्यागार शेतात उभे असलेले भारतीय शेतकरी",
    utilWeatherTitle: "हवामान",
    utilWeatherSub: "7 दिवसांचा अंदाज",
    utilRatesTitle: "बाजारभाव",
    utilRatesSub: "दैनंदिन मंडी दर",
    utilDoctorTitle: "क्रॉप डॉक्टर",
    utilDoctorSub: "पिकाचा फोटो तपासा",
    utilGuidesTitle: "पीक मार्गदर्शक",
    utilGuidesSub: "उपयुक्त काळजी सल्ला",
    freshHeading: "शेतातून थेट ताजे",
    freshSub: "शेतकऱ्यांकडून थेट खरेदीसाठी उपलब्ध पिके.",
    viewMarket: "बाजार पाहा",
    emptyTitle: "अद्याप कोणत्याही सक्रिय नोंदी नाहीत",
    emptyBody: "जवळच्या खरेदीदारांसाठी तुमचे पहिले पीक नोंदवा.",
    demoBadge: "डेमो",
  },
} as const;

export function HomeView({
  listings,
  source,
}: {
  listings: PublicListing[];
  source: "demo" | "supabase";
}) {
  const { locale, dict } = useI18n();
  const copy = HOME_COPY[locale];

  const utilities = [
    {
      href: "/weather",
      icon: CloudSun,
      title: copy.utilWeatherTitle,
      subtitle: copy.utilWeatherSub,
    },
    {
      href: "/rates",
      icon: TrendingUp,
      title: copy.utilRatesTitle,
      subtitle: copy.utilRatesSub,
    },
    {
      href: "/assistant/doctor",
      icon: Stethoscope,
      title: copy.utilDoctorTitle,
      subtitle: copy.utilDoctorSub,
    },
    {
      href: "/guide",
      icon: BookOpen,
      title: copy.utilGuidesTitle,
      subtitle: copy.utilGuidesSub,
    },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl space-y-10 px-4 pt-5 pb-14 sm:px-6 sm:pt-7 lg:space-y-12 lg:px-8">
      {/* Hero Section */}
      <section
        aria-labelledby="hero-heading"
        className="relative overflow-hidden rounded-[28px] bg-primary-dark shadow-sm"
      >
        <div className="relative min-h-[380px] w-full sm:min-h-[440px] lg:min-h-[500px]">
          <Image
            src="/images/hero-farmer.jpg"
            alt={copy.heroAlt}
            fill
            priority
            sizes="(max-width: 1280px) 100vw, 1280px"
            className="object-cover object-[80%_12%] sm:object-[88%_12%]"
          />

          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#0e2417]/95 via-[#0e2417]/72 to-[#0e2417]/15 sm:from-[#0e2417]/90 sm:via-[#0e2417]/50 sm:to-transparent"
          />

          <div className="relative z-10 flex min-h-[380px] max-w-xl flex-col justify-center px-6 py-10 sm:min-h-[440px] sm:px-10 lg:min-h-[500px] lg:px-14">
            <h1
              id="hero-heading"
              className="text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl"
            >
              <span className="block">{copy.heroLine1}</span>
              <span className="block text-accent">{copy.heroLine2}</span>
            </h1>

            <p className="mt-4 max-w-md text-base font-medium leading-relaxed text-white/90 sm:text-xl">
              {copy.heroSubtitle}
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/sell"
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl bg-accent px-7 py-3 text-base font-bold text-foreground shadow-sm transition-transform hover:brightness-95 active:scale-[0.99]"
              >
                {copy.sellCta}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <Link
                href="/market"
                className="inline-flex min-h-[50px] items-center justify-center rounded-xl bg-white px-7 py-3 text-base font-semibold text-foreground shadow-sm transition-colors hover:bg-background"
              >
                {copy.browseCta}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Compact Horizontal Weather & Quick Access Bar */}
      <section aria-label="Quick access">
        <div className="grid grid-cols-2 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_1px_2px_rgba(20,36,28,0.04)] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          {utilities.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group flex items-center gap-3.5 px-4 py-4 transition-colors hover:bg-background/80 sm:px-5 sm:py-4.5"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/8 text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-foreground sm:text-base">
                    {item.title}
                  </p>
                  <p className="hidden truncate text-xs text-muted sm:block">
                    {item.subtitle}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Fresh from the Farm — Marketplace Preview */}
      <section aria-labelledby="fresh-heading" className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2
              id="fresh-heading"
              className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
            >
              {copy.freshHeading}
            </h2>
            <p className="mt-1 text-sm text-muted sm:text-base">
              {copy.freshSub}
            </p>
          </div>

          <Link
            href="/market"
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 text-sm font-semibold text-primary transition-colors hover:text-primary-dark sm:text-base"
          >
            {copy.viewMarket}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {listings.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {listings.map((listing) => {
              const cropName = getLocalizedCropName(listing, locale);
              const price = priceFromPerKg(
                listing.pricePerKg,
                listing.displayUnit,
              );
              const unitLabel =
                listing.displayUnit === "quintal"
                  ? dict.market.unitQuintal
                  : dict.market.unitKg;

              return (
                <Link
                  key={listing.id}
                  href={`/market/${listing.id}`}
                  className="group overflow-hidden rounded-2xl border border-border bg-surface transition-all hover:border-primary/40 hover:shadow-md"
                >
                  <div className="relative">
                    <CropVisual
                      cropSlug={listing.cropSlug}
                      category={listing.cropCategory}
                      className="aspect-[4/3] w-full"
                    />
                    {source === "demo" || listing.isDemo ? (
                      <span className="absolute top-3 left-3 rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-foreground shadow-xs">
                        {copy.demoBadge}
                      </span>
                    ) : null}
                  </div>

                  <div className="p-4">
                    <h3 className="truncate text-base font-bold text-foreground group-hover:text-primary">
                      {cropName}
                    </h3>

                    <p className="mt-1 text-lg font-extrabold text-primary">
                      {formatInr(price, locale)}
                      <span className="text-xs font-medium text-muted">
                        /{unitLabel}
                      </span>
                    </p>

                    <p className="mt-2 flex items-center gap-1.5 truncate text-xs text-muted">
                      <MapPin
                        className="h-3.5 w-3.5 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                      <span className="truncate">
                        {listing.district}, {listing.state}
                      </span>
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface px-6 py-12 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Sprout className="h-6 w-6" aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-lg font-bold text-foreground">
              {copy.emptyTitle}
            </h3>
            <p className="mt-1 max-w-md text-sm text-muted">{copy.emptyBody}</p>
            <Link
              href="/sell"
              className="mt-5 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-accent px-6 text-sm font-bold text-foreground transition-colors hover:brightness-95"
            >
              {copy.sellCta}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}

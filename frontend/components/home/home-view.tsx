"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  ChevronRight,
  CloudSun,
  Leaf,
  Sprout,
  Stethoscope,
  Users,
} from "lucide-react";
import { useI18n } from "@frontend/i18n/provider";
import { CropVisual } from "@frontend/features/marketplace/components/crop-visual";
import {
  formatInr,
  getLocalizedCropName,
  priceFromPerKg,
  type PublicListing,
} from "@backend/domain/marketplace";

export interface HomeWeatherSummary {
  district: string;
  temperatureC: number;
  rainChance: number;
  humidity: number;
}

const HOME_COPY = {
  en: {
    heroLine1: "Farm smarter.",
    heroLine2: "Sell directly.",
    heroSubtitle:
      "KisanMitra is an all-in-one agricultural marketplace for Indian farmers.",
    sellCta: "Sell crop",
    findBuyersCta: "Find buyers",
    heroAlt:
      "Smiling Indian farmer in a green field holding a basket of fresh vegetables",
    weatherLabel: "Weather Advisory",
    weatherFallback: "Check today’s local forecast and farming advisories.",
    weatherRainAdvice: "Rain likely today — protect harvested produce.",
    weatherClearAdvice: "Good window for field inspection and transport.",
    viewAdvice: "View advice",
    quickRatesTitle: "Mandi rates",
    quickRatesSub: "Check latest crop prices at nearby mandis",
    quickDoctorTitle: "Crop Doctor",
    quickDoctorSub: "Get help for crop problems (pests, diseases)",
    quickGuideTitle: "Crop guide",
    quickGuideSub: "Practical, step-by-step farming guidance",
    freshHeading: "Fresh crops from farmers",
    viewAllCrops: "View all crops",
    viewAllShort: "View all",
    fromPrefix: "From",
    emptyTitle: "No active listings yet",
    emptyBody: "Be the first farmer to list your harvest for nearby buyers.",
    demoBadge: "DEMO",
  },
  hi: {
    heroLine1: "समझदारी से खेती।",
    heroLine2: "सीधी बिक्री।",
    heroSubtitle:
      "KisanMitra भारतीय किसानों के लिए सीधा बाज़ार और खेती सहायता मंच है।",
    sellCta: "फसल बेचें",
    findBuyersCta: "खरीदार खोजें",
    heroAlt: "ताज़ी सब्ज़ियों की टोकरी लिए हरे खेत में मुस्कुराते भारतीय किसान",
    weatherLabel: "मौसम सलाह",
    weatherFallback: "आज का स्थानीय मौसम और खेती सुझाव देखें।",
    weatherRainAdvice: "आज बारिश की संभावना — कटी हुई फसल ढँककर रखें।",
    weatherClearAdvice: "खेत निरीक्षण और मंडी परिवहन के लिए अनुकूल मौसम।",
    viewAdvice: "सलाह देखें",
    quickRatesTitle: "मंडी भाव",
    quickRatesSub: "नज़दीकी मंडियों के ताज़ा फसल भाव देखें",
    quickDoctorTitle: "क्रॉप डॉक्टर",
    quickDoctorSub: "कीट व रोग की समस्या के लिए सहायता पाएँ",
    quickGuideTitle: "फसल मार्गदर्शिका",
    quickGuideSub: "उपयोगी, चरण-दर-चरण खेती मार्गदर्शन",
    freshHeading: "किसानों से ताज़ा फसलें",
    viewAllCrops: "सभी फसलें देखें",
    viewAllShort: "सभी देखें",
    fromPrefix: "स्थान:",
    emptyTitle: "अभी कोई सक्रिय लिस्टिंग नहीं है",
    emptyBody: "नज़दीकी खरीदारों के लिए अपनी पहली फसल दर्ज करें।",
    demoBadge: "डेमो",
  },
  mr: {
    heroLine1: "हुशारीने शेती.",
    heroLine2: "थेट विक्री.",
    heroSubtitle:
      "KisanMitra हे भारतीय शेतकऱ्यांसाठी थेट बाजार आणि शेती मार्गदर्शन मंच आहे.",
    sellCta: "पीक विका",
    findBuyersCta: "खरेदीदार शोधा",
    heroAlt: "ताज्या भाज्यांची टोपली घेऊन हिरव्या शेतात उभे भारतीय शेतकरी",
    weatherLabel: "हवामान सल्ला",
    weatherFallback: "आजचा स्थानिक हवामान अंदाज आणि शेती सल्ला पाहा.",
    weatherRainAdvice: "आज पावसाची शक्यता — काढलेला माल झाकून ठेवा.",
    weatherClearAdvice: "शेत पाहणी व बाजार वाहतुकीसाठी चांगले हवामान.",
    viewAdvice: "सल्ला पाहा",
    quickRatesTitle: "बाजारभाव",
    quickRatesSub: "जवळच्या बाजार समितीचे ताजे दर तपासा",
    quickDoctorTitle: "क्रॉप डॉक्टर",
    quickDoctorSub: "कीड व रोगांसाठी त्वरित मदत मिळवा",
    quickGuideTitle: "पीक मार्गदर्शक",
    quickGuideSub: "उपयुक्त टप्प्याटप्प्याचे शेती मार्गदर्शन",
    freshHeading: "शेतकऱ्यांकडून ताजी पिके",
    viewAllCrops: "सर्व पिके पाहा",
    viewAllShort: "सर्व पाहा",
    fromPrefix: "ठिकाण:",
    emptyTitle: "अद्याप कोणत्याही सक्रिय नोंदी नाहीत",
    emptyBody: "जवळच्या खरेदीदारांसाठी तुमचे पहिले पीक नोंदवा.",
    demoBadge: "डेमो",
  },
} as const;

export function HomeView({
  listings,
  source,
  weather,
}: {
  listings: PublicListing[];
  source: "demo" | "supabase";
  weather: HomeWeatherSummary | null;
}) {
  const { locale, dict } = useI18n();
  const copy = HOME_COPY[locale];

  const weatherAdvice = weather
    ? weather.rainChance >= 40
      ? copy.weatherRainAdvice
      : copy.weatherClearAdvice
    : copy.weatherFallback;

  const quickActions = [
    {
      href: "/rates",
      icon: BarChart3,
      title: copy.quickRatesTitle,
      subtitle: copy.quickRatesSub,
    },
    {
      href: "/assistant/doctor",
      icon: Stethoscope,
      title: copy.quickDoctorTitle,
      subtitle: copy.quickDoctorSub,
    },
    {
      href: "/guide",
      icon: BookOpen,
      title: copy.quickGuideTitle,
      subtitle: copy.quickGuideSub,
    },
  ];

  return (
    <div className="bg-background">
      {/* SECTION 1: Balanced Full-Bleed Continuous Hero */}
      <section
        aria-labelledby="hero-heading"
        className="relative overflow-hidden border-b border-border/60 bg-background"
      >
        {/* Full-Width Seamless Farmer Photo with Balanced Composition */}
        <div className="pointer-events-none absolute inset-0">
          <Image
            src="/images/hero-farmer-basket.jpg"
            alt={copy.heroAlt}
            fill
            priority
            sizes="100vw"
            className="object-cover object-[76%_14%] sm:object-[68%_15%] lg:object-[60%_15%]"
          />
          {/* Tight cream fade on left side only — stronger on mobile for crisp subtitle legibility */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-background via-background/96 via-48% to-background/20 sm:from-background sm:via-background/72 sm:via-28% sm:to-transparent"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-background/45 via-transparent to-transparent sm:hidden"
          />
        </div>

        <div className="relative z-10 mx-auto flex min-h-[340px] max-w-[1280px] flex-col justify-center px-4 py-9 sm:min-h-[430px] sm:px-6 lg:min-h-[480px] lg:px-10">
          <div className="km-animate-fade-up max-w-[270px] sm:max-w-[460px] lg:max-w-[520px]">
            <h1
              id="hero-heading"
              className="font-serif text-[30px] font-bold leading-[1.12] tracking-tight text-heading sm:text-[46px] lg:text-[54px]"
            >
              <span className="block">{copy.heroLine1}</span>
              <span className="block">{copy.heroLine2}</span>
            </h1>

            <p className="mt-3 text-[14px] leading-relaxed text-foreground/80 sm:mt-4 sm:max-w-[390px] sm:text-[17px] sm:text-muted">
              {copy.heroSubtitle}
            </p>

            <div className="mt-5 flex flex-col gap-2.5 sm:mt-7 sm:flex-row sm:items-center sm:gap-3">
              <Link
                href="/sell"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-[10px] bg-primary-button px-5 py-2.5 text-[15px] font-semibold text-white shadow-[0_1px_3px_rgba(20,83,45,0.2)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary hover:shadow-md active:scale-[0.98] sm:min-h-[48px] sm:px-6"
              >
                <Leaf className="h-4 w-4" aria-hidden="true" />
                {copy.sellCta}
              </Link>

              <Link
                href="/market/demand"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-[10px] border border-heading/25 bg-surface/92 px-5 py-2.5 text-[15px] font-semibold text-heading transition-all duration-200 hover:-translate-y-0.5 hover:bg-card-cream hover:shadow-sm active:scale-[0.98] sm:min-h-[48px] sm:px-6"
              >
                <Users className="h-4 w-4" aria-hidden="true" />
                {copy.findBuyersCta}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Container */}
      <div className="mx-auto max-w-[1280px] space-y-5 px-4 py-5 pb-12 sm:space-y-8 sm:px-6 sm:py-8 lg:px-10">
        {/* SECTION 2: Compact Weather Advisory Strip */}
        <section
          aria-label={copy.weatherLabel}
          className="km-animate-fade-up km-delay-1"
        >
          <Link
            href="/weather"
            className="group flex flex-nowrap items-center justify-between gap-3 rounded-[14px] border border-border/80 bg-weather-bg px-4 py-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-sm sm:px-6"
          >
            <div className="flex min-w-0 items-center gap-3 sm:gap-4">
              <CloudSun
                className="h-8 w-8 shrink-0 text-amber-500"
                strokeWidth={1.7}
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1 sm:flex sm:items-center sm:gap-4">
                <span className="hidden font-serif text-[16px] font-bold whitespace-nowrap text-heading sm:inline">
                  {copy.weatherLabel}
                </span>
                <span className="hidden h-5 w-px bg-heading/20 sm:inline-block" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    {weather ? (
                      <span className="text-lg font-bold text-heading">
                        {Math.round(weather.temperatureC)}°C
                      </span>
                    ) : null}
                    <p className="text-xs leading-snug text-foreground/85 sm:text-[15px]">
                      {weatherAdvice}
                    </p>
                  </div>
                  {weather ? (
                    <p className="text-xs text-muted sm:hidden">
                      {weather.district}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>

            <span className="hidden shrink-0 items-center gap-1.5 text-sm font-semibold text-heading transition-transform group-hover:translate-x-0.5 sm:inline-flex">
              {copy.viewAdvice}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
            <ChevronRight
              className="h-5 w-5 shrink-0 text-heading sm:hidden"
              aria-hidden="true"
            />
          </Link>
        </section>

        {/* SECTION 3: 3 Quick Action Cards */}
        <section
          aria-label="Quick actions"
          className="km-animate-fade-up km-delay-2"
        >
          <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
            {quickActions.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex flex-col justify-between gap-2 rounded-[14px] border border-border bg-card-cream p-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/35 hover:bg-surface hover:shadow-md active:scale-[0.98] sm:flex-row sm:items-center sm:gap-4 sm:p-5"
                >
                  <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center text-primary sm:h-12 sm:w-12">
                      <Icon
                        className="h-7 w-7 sm:h-9 sm:w-9"
                        strokeWidth={1.7}
                        aria-hidden="true"
                      />
                    </span>
                    <div className="min-w-0">
                      <h2 className="font-serif text-[13px] font-bold leading-snug text-heading sm:text-[18px]">
                        {item.title}
                      </h2>
                      <p className="mt-0.5 hidden text-[13px] leading-snug text-muted sm:block">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                  <ArrowRight
                    className="hidden h-4 w-4 shrink-0 text-heading transition-transform group-hover:translate-x-0.5 sm:block"
                    aria-hidden="true"
                  />
                </Link>
              );
            })}
          </div>
        </section>

        {/* SECTION 4: Fresh crops from farmers */}
        <section
          aria-labelledby="fresh-heading"
          className="km-animate-fade-up km-delay-3 space-y-4 sm:space-y-5"
        >
          <div className="flex items-end justify-between gap-3">
            <h2
              id="fresh-heading"
              className="font-serif text-[22px] font-bold leading-tight text-heading sm:text-[28px]"
            >
              {copy.freshHeading}
            </h2>
            <Link
              href="/market"
              className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-heading transition-colors hover:text-primary"
            >
              <span className="hidden sm:inline">{copy.viewAllCrops}</span>
              <span className="sm:hidden">{copy.viewAllShort}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {listings.length > 0 ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-5">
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
                    className="group flex flex-row items-center overflow-hidden rounded-[14px] border border-border bg-surface shadow-[0_1px_3px_rgba(20,53,31,0.04)] transition-all hover:border-primary/40 hover:shadow-md sm:flex-col sm:items-stretch"
                  >
                    <div className="relative h-20 w-24 shrink-0 sm:h-auto sm:w-full">
                      <CropVisual
                        cropSlug={listing.cropSlug}
                        category={listing.cropCategory}
                        className="h-full w-full sm:aspect-[16/10]"
                      />
                      {source === "demo" || listing.isDemo ? (
                        <span className="absolute top-2 left-2 rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold text-heading">
                          {copy.demoBadge}
                        </span>
                      ) : null}
                    </div>

                    <div className="flex flex-1 items-center justify-between gap-2 px-3.5 py-3 sm:px-4 sm:py-3.5">
                      <div className="min-w-0">
                        <h3 className="truncate font-serif text-[16px] font-bold text-heading group-hover:text-primary sm:text-[18px]">
                          {cropName}
                        </h3>
                        <p className="truncate text-xs text-muted sm:text-[13px]">
                          {copy.fromPrefix} {listing.state}
                        </p>
                      </div>

                      <p className="shrink-0 text-right text-[18px] font-bold text-heading sm:text-[21px]">
                        {formatInr(price, locale)}
                        <span className="text-xs font-medium text-muted">
                          {" "}
                          / {unitLabel}
                        </span>
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-[14px] border border-dashed border-border bg-card-cream px-6 py-10 text-center">
              <Sprout className="h-8 w-8 text-primary" aria-hidden="true" />
              <h3 className="mt-3 font-serif text-lg font-bold text-heading">
                {copy.emptyTitle}
              </h3>
              <p className="mt-1 max-w-md text-sm text-muted">
                {copy.emptyBody}
              </p>
              <Link
                href="/sell"
                className="mt-4 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[10px] bg-primary-button px-5 text-sm font-semibold text-white hover:bg-primary"
              >
                <Leaf className="h-4 w-4" aria-hidden="true" />
                {copy.sellCta}
              </Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

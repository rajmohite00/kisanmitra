"use client";

import { useEffect, useState } from "react";
import { useVoiceContext } from "@frontend/features/voice/voice-context";
import { useSpeechVoice } from "@frontend/features/voice/use-speech-voice";
import {
  findDistrictBySlug,
  type WeatherForecast,
} from "@backend/domain/weather";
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
  Mic,
  Calculator,
  Landmark,
  Users,
  Volume2,
  Square,
  MapPin,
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
    line1: "Your farm.",
    line2: "Your market.",
    intro: "Check mandi prices, find buyers and ask about your crops.",
    speak: "Speak or type",
    listen: "Listen",
    stop: "Stop",
    sellCta: "Sell crop",
    weather: "Local weather",
    choose: "Choose district",
    rain: "rain today",
    tools: [
      "Mandi rates",
      "Find buyers",
      "Crop Doctor",
      "Crop guides",
      "Selling calculator",
      "Farm schemes",
    ],
    help: "Tap Speak or type. Say your crop and what you need, for example, what is the onion price? To sell, tap Sell crop and sign in.",
    freshHeading: "Crops for sale",
    viewAllCrops: "View market",
    viewAllShort: "View all",
    emptyTitle: "No crops for sale yet",
    emptyBody: "List your harvest for nearby buyers.",
    demoBadge: "Sample",
  },
  hi: {
    line1: "आपकी खेती।",
    line2: "आपका बाज़ार।",
    intro: "मंडी भाव देखें, खरीदार खोजें और अपनी फसल के बारे में पूछें।",
    speak: "बोलें या लिखें",
    listen: "सुनें",
    stop: "रोकें",
    sellCta: "फसल बेचें",
    weather: "स्थानीय मौसम",
    choose: "ज़िला चुनें",
    rain: "आज बारिश की संभावना",
    tools: [
      "मंडी भाव",
      "खरीदार खोजें",
      "फसल की जाँच",
      "खेती सीखें",
      "बिक्री का हिसाब",
      "किसान योजनाएँ",
    ],
    help: "बोलें या लिखें का बटन दबाएँ। फसल का नाम और सवाल बोलें। जैसे, प्याज़ का भाव क्या है? बेचने के लिए फसल बेचें दबाएँ और लॉगिन करें।",
    freshHeading: "बिक्री के लिए फसलें",
    viewAllCrops: "बाज़ार देखें",
    viewAllShort: "सभी देखें",
    emptyTitle: "अभी कोई फसल नहीं है",
    emptyBody: "खरीदारों को अपनी फसल की जानकारी दें।",
    demoBadge: "नमूना",
  },
  mr: {
    line1: "तुमची शेती.",
    line2: "तुमची बाजारपेठ.",
    intro: "बाजारभाव पाहा, खरेदीदार शोधा आणि पिकाबद्दल प्रश्न विचारा.",
    speak: "बोला किंवा लिहा",
    listen: "ऐका",
    stop: "थांबा",
    sellCta: "पीक विका",
    weather: "स्थानिक हवामान",
    choose: "जिल्हा निवडा",
    rain: "आज पावसाची शक्यता",
    tools: [
      "बाजारभाव",
      "खरेदीदार शोधा",
      "पीक तपासणी",
      "शेती शिका",
      "विक्रीचा हिशोब",
      "शेतकरी योजना",
    ],
    help: "बोला किंवा लिहा हे बटण दाबा. पिकाचे नाव आणि प्रश्न सांगा. उदाहरणार्थ, कांद्याचा भाव काय आहे? विक्रीसाठी पीक विका दाबा आणि लॉगिन करा.",
    freshHeading: "विक्रीसाठी पिके",
    viewAllCrops: "बाजार पाहा",
    viewAllShort: "सर्व पाहा",
    emptyTitle: "सध्या विक्रीसाठी पिके नाहीत",
    emptyBody: "खरेदीदारांना तुमच्या पिकाची माहिती द्या.",
    demoBadge: "नमुना",
  },
};

const tools = [
  ["/rates", BarChart3, "bg-amber-100 text-amber-800"],
  ["/market/demand", Users, "bg-emerald-100 text-emerald-800"],
  ["/assistant/doctor", Stethoscope, "bg-rose-100 text-rose-800"],
  ["/guide", BookOpen, "bg-sky-100 text-sky-800"],
  ["/rates/calculator", Calculator, "bg-violet-100 text-violet-800"],
  ["/schemes", Landmark, "bg-orange-100 text-orange-800"],
] as const;

function WeatherLink() {
  const { locale } = useI18n();
  const copy = HOME_COPY[locale];
  const [district, setDistrict] = useState("");
  const [weather, setWeather] = useState<WeatherForecast>();
  useEffect(() => {
    let slug;
    try {
      slug = localStorage.getItem("km-district");
    } catch {
      return;
    }
    const place = findDistrictBySlug(slug ?? "");
    if (!place) return;
    setDistrict(place.name);
    const controller = new AbortController();
    fetch("/api/weather?district=" + place.slug, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((result) => {
        if (result?.ok) setWeather(result.data);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);
  return (
    <Link
      href="/weather"
      className="flex items-center gap-3 rounded-2xl bg-[#edf3e8] px-4 py-3 text-heading md:absolute md:right-6 md:bottom-6 md:max-w-[40%] md:bg-white/95 md:shadow-md"
    >
      <CloudSun size={32} className="shrink-0 text-primary" aria-hidden />
      <div className="flex-1">
        <div className="font-bold">
          {district || copy.weather}{" "}
          {weather && Math.round(weather.temperatureC) + "°C"}
        </div>
        <div className="flex items-center gap-1 text-sm">
          {weather ? (
            copy.rain + " " + weather.daily[0]?.precipitationProbPct + "%"
          ) : (
            <>
              <MapPin size={15} aria-hidden />
              {district ? copy.weather : copy.choose}
            </>
          )}
        </div>
      </div>
      <ChevronRight size={18} aria-hidden />
    </Link>
  );
}

export function HomeView({
  listings,
  source,
}: {
  listings: PublicListing[];
  source: "demo" | "supabase";
}) {
  const { locale, dict } = useI18n();
  const copy = HOME_COPY[locale];
  const { openPanel } = useVoiceContext();
  const voice = useSpeechVoice(locale);

  return (
    <div className="mx-auto max-w-[1280px] px-3 pt-3 pb-12 sm:px-6 sm:pt-6 lg:px-10">
      <div className="space-y-6 sm:space-y-9">
        <section aria-labelledby="hero-heading" className="relative grid gap-3">
          <div className="relative isolate overflow-hidden rounded-[24px] bg-primary-dark px-5 py-7 sm:px-10 sm:py-12 lg:px-14">
            <Image
              src="/images/harvest.webp"
              fill
              priority
              alt=""
              sizes="(max-width: 1280px) 100vw, 1200px"
              className="-z-20 object-cover object-[65%_54%]"
            />
            <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,#082d20ed,#0c301ecc_35%,#14291315_85%)] max-sm:bg-[linear-gradient(60deg,#08281ff5,#102d1dbb_58%,#102d1d11)]" />
            <h1
              id="hero-heading"
              className="text-[clamp(2rem,5vw,4rem)] leading-[1.14] font-bold tracking-tight text-white"
            >
              {copy.line1}
              <br />
              <span className="text-[#ffda79]">{copy.line2}</span>
            </h1>
            <p className="mt-4 max-w-[23em] text-base text-white sm:max-w-[49%] sm:text-lg lg:max-w-[420px]">
              {copy.intro}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2 sm:gap-3 max-[370px]:text-sm">
              <button
                onClick={() => {
                  voice.stopSpeaking();
                  openPanel();
                }}
                className="flex min-h-12 cursor-pointer items-center gap-2 rounded-xl bg-[#ffcc57] px-3 font-bold text-primary-dark hover:bg-amber-200 max-[370px]:px-2 sm:px-5"
              >
                <Mic size={20} aria-hidden />
                {copy.speak}
              </button>
              <Link
                href="/sell"
                className="flex min-h-12 items-center gap-2 rounded-xl bg-white px-3 font-bold text-heading hover:bg-green-50 max-[370px]:px-2 sm:px-5"
              >
                {copy.sellCta}
                <ArrowRight size={18} aria-hidden />
              </Link>
            </div>
            {voice.ttsSupported && (
              <button
                className="absolute top-3 right-3 flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-black/55 px-3 text-sm font-semibold text-white sm:top-6 sm:right-6"
                onClick={() =>
                  voice.isSpeaking
                    ? voice.stopSpeaking()
                    : voice.speak(copy.help)
                }
              >
                {voice.isSpeaking ? (
                  <Square size={16} />
                ) : (
                  <Volume2 size={18} />
                )}
                {voice.isSpeaking ? copy.stop : copy.listen}
              </button>
            )}
          </div>
          <WeatherLink />
        </section>
        <div className="grid grid-cols-3 gap-2 sm:gap-3 lg:grid-cols-6">
          {tools.map(([href, Icon, color], i) => (
            <Link
              key={href}
              href={href}
              className="flex flex-col items-center gap-2 rounded-2xl border border-border bg-white px-1 py-4 text-center text-sm leading-snug font-semibold text-heading transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm sm:text-base"
            >
              <span
                className={`grid size-12 place-items-center rounded-2xl ${color}`}
              >
                <Icon aria-hidden size={25} />
              </span>
              {copy.tools[i]}
            </Link>
          ))}
        </div>
        {/* SECTION 4: Fresh crops from farmers */}
        <section
          aria-labelledby="fresh-heading"
          className="space-y-4 sm:space-y-5"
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
                        className="h-full w-full sm:aspect-[2/1]"
                      />
                      {source === "demo" || listing.isDemo ? (
                        <span className="absolute top-2 left-2 rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-heading">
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
                          {listing.district}, {listing.state}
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

"use client";
import Link from "next/link";
import Image from "next/image";
import { useState, useEffect, type ReactNode } from "react";
import {
  Mic,
  Camera,
  MapPin,
  ChevronDown,
  Volume2,
  Square,
  CloudSun,
  ArrowUpRight,
} from "lucide-react";
import { useI18n } from "@frontend/i18n/provider";
import { useVoiceContext } from "@frontend/features/voice/voice-context";
import { useSpeechVoice } from "@frontend/features/voice/use-speech-voice";
import { useCrop } from "@frontend/features/farm/use-farm";
import {
  INDIAN_DISTRICTS,
  findDistrictBySlug,
  type WeatherForecast,
} from "@backend/domain/weather";
import { FarmPlan } from "./farm-plan";

const words = {
  en: {
    hello: "Namaste, Kisan!",
    question: "What would you like to do today?",
    talk: "Ask by voice",
    photo: "Crop Doctor",
    where: "Select district",
    weather: "Weather",
    rain: "rain today",
    listen: "Listen",
    stop: "Stop",
    read: "Tap the microphone to speak or type your question. Use Crop Doctor to check a crop problem. Select your district for weather. Choose a crop below to keep track of farm work.",
    tools: [
      "Marketplace",
      "Mandi prices",
      "Find buyers",
      "Crop guides",
      "Sale calculator",
      "Govt. schemes",
    ],
  },
  hi: {
    hello: "नमस्ते, किसान मित्र!",
    question: "आज आप क्या करना चाहते हैं?",
    talk: "बोलकर पूछें",
    photo: "फसल की जाँच",
    where: "ज़िला चुनें",
    weather: "मौसम",
    rain: "आज बारिश",
    listen: "सुनें",
    stop: "रोकें",
    read: "माइक दबाकर सवाल बोलें या लिखें। फसल की परेशानी के लिए फसल की जाँच दबाएँ। मौसम के लिए ज़िला चुनें। नीचे अपनी फसल चुनकर खेती के काम याद रखें।",
    tools: [
      "बाज़ार",
      "मंडी भाव",
      "खरीदार खोजें",
      "खेती सीखें",
      "बिक्री का हिसाब",
      "सरकारी योजनाएँ",
    ],
  },
  mr: {
    hello: "नमस्कार, शेतकरी मित्रा!",
    question: "आज तुम्हाला काय करायचं आहे?",
    talk: "बोलून विचारा",
    photo: "पीक तपासणी",
    where: "जिल्हा निवडा",
    weather: "हवामान",
    rain: "आज पाऊस",
    listen: "ऐका",
    stop: "थांबा",
    read: "माईक दाबून प्रश्न बोला किंवा लिहा. पिकाच्या अडचणीसाठी पीक तपासणी दाबा. हवामानासाठी जिल्हा निवडा. खाली पीक निवडून शेतीच्या कामांची नोंद ठेवा.",
    tools: [
      "बाजार",
      "बाजारभाव",
      "खरेदीदार शोधा",
      "शेती शिका",
      "विक्रीचा हिशोब",
      "सरकारी योजना",
    ],
  },
};
const routes = [
  "/market",
  "/rates",
  "/market/demand",
  "/guide",
  "/rates/calculator",
  "/schemes",
];
export function HomeView({
  prices,
  children,
  date,
}: {
  prices: ReactNode;
  children: ReactNode;
  date: string;
}) {
  const { locale, dict } = useI18n();
  const t = words[locale];
  const { openPanel, sttSupported } = useVoiceContext();
  const voice = useSpeechVoice(locale);
  const farm = useCrop();
  const [slug, setSlug] = useState("");
  const [forecast, setForecast] = useState<WeatherForecast>();
  const [busy, setBusy] = useState(false);
  const district = findDistrictBySlug(slug);
  useEffect(() => {
    try {
      setSlug(
        findDistrictBySlug(localStorage.getItem("km-district") ?? "")?.slug ??
          "",
      );
    } catch {}
  }, []);
  useEffect(() => {
    if (!district) return;
    const controller = new AbortController();
    setBusy(true);
    fetch("/api/weather?district=" + district.slug, {
      signal: controller.signal,
    })
      .then((r) => r.json())
      .then((json) => {
        if (!controller.signal.aborted && json.ok) setForecast(json.data);
      })
      .catch(() => {})
      .finally(() => {
        if (!controller.signal.aborted) setBusy(false);
      });
    return () => controller.abort();
  }, [district]);
  const day = new Intl.DateTimeFormat(locale + "-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "Asia/Kolkata",
  }).format(new Date(date));
  return (
    <div className="farm-shell">
      <section className="farm-hero" aria-labelledby="hello">
        <Image
          src="/images/valley.webp"
          alt=""
          fill
          priority
          sizes="(max-width: 820px) 820px, (max-width: 1280px) 100vw, 1200px"
          className="scenery"
        />
        <div className="farm-welcome">
          <div className="farm-date">
            {day}
            {voice.ttsSupported && (
              <button
                type="button"
                className="farm-read"
                onClick={() =>
                  voice.isSpeaking ? voice.stopSpeaking() : voice.speak(t.read)
                }
              >
                {voice.isSpeaking ? (
                  <Square size={16} />
                ) : (
                  <Volume2 size={18} />
                )}
                {voice.isSpeaking ? t.stop : t.listen}
              </button>
            )}
          </div>
          <h1 id="hello">{t.hello}</h1>
          <p>{t.question}</p>
          <div className="farm-actions">
            <button
              onClick={() => {
                voice.stopSpeaking();
                openPanel(sttSupported);
              }}
            >
              <Mic size={21} />
              {sttSupported
                ? t.talk
                : {
                    en: "Ask KisanMitra",
                    hi: "लिखकर पूछें",
                    mr: "लिहून विचारा",
                  }[locale]}
            </button>
            <Link
              href={
                farm.crop
                  ? "/assistant/doctor?crop=" + encodeURIComponent(farm.crop)
                  : "/assistant/doctor"
              }
            >
              <Camera size={21} />
              {t.photo}
            </Link>
          </div>
        </div>
        <div className="farm-weather">
          <label>
            <MapPin size={17} />
            {district?.name ?? t.where}
            <ChevronDown size={15} />
            <select
              aria-label={t.where}
              value={slug}
              onChange={(e) => {
                const next = e.target.value;
                setForecast(undefined);
                setSlug(next);
                try {
                  localStorage.setItem("km-district", next);
                } catch {}
                window.dispatchEvent(
                  new CustomEvent("km-place", { detail: next }),
                );
              }}
            >
              <option value="">{t.where}</option>
              {INDIAN_DISTRICTS.map((d) => (
                <option value={d.slug} key={d.slug}>
                  {d.name}, {d.state}
                </option>
              ))}
            </select>
          </label>
          <Link href="/weather" aria-live="polite">
            <CloudSun size={22} />
            {busy ? (
              dict.common.loading
            ) : forecast ? (
              <>
                {forecast.temperatureC}°C{" "}
                <span>
                  {t.rain} {forecast.daily[0]?.precipitationProbPct}%
                </span>
              </>
            ) : (
              t.weather
            )}
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>
      <nav className="farm-tools" aria-label={t.question}>
        {routes.map((href, i) => (
          <Link key={href} href={href}>
            <span
              aria-hidden
              style={{
                backgroundPosition:
                  (i % 3) * 50 + "% " + (i > 2 ? 100 : 0) + "%",
              }}
            />
            {t.tools[i]}
          </Link>
        ))}
      </nav>
      <div className="farm-grid">
        {prices}
        <FarmPlan {...farm} />
      </div>
      {children}
    </div>
  );
}

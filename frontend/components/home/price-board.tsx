"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Star,
  Volume2,
  Square,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import { homePrices } from "@backend/domain/farm";
import { formatInr } from "@backend/domain/marketplace";
import { type MandiObservation, mandiSeriesKey } from "@backend/domain/mandi";
import { findDistrictBySlug } from "@backend/domain/weather";
import { useI18n } from "@frontend/i18n/provider";
import { localizePlace, localizeVariety } from "@frontend/i18n/localize-geo";
import { storageError, useMarkets } from "@frontend/features/farm/use-farm";
import { CropVisual } from "@frontend/features/marketplace/components/crop-visual";
import { useSpeechVoice } from "@frontend/features/voice/use-speech-voice";

const text = {
  en: {
    title: "Mandi prices",
    all: "All prices",
    demo: "Sample prices",
    missing: "Saved price unavailable",
    remove: "Remove",
    save: "Save market",
    limit: "Four saved. Remove a star to save another.",
    change: "Change since",
    unit: "per",
  },
  hi: {
    title: "मंडी भाव",
    all: "सभी भाव",
    demo: "नमूना भाव",
    missing: "सेव किया भाव नहीं मिला",
    remove: "हटाएँ",
    save: "मंडी सेव करें",
    limit: "चार मंडियाँ सेव हैं। नई जोड़ने के लिए एक तारा हटाएँ।",
    change: "से बदलाव",
    unit: "प्रति",
  },
  mr: {
    title: "बाजारभाव",
    all: "सर्व भाव",
    demo: "नमुना भाव",
    missing: "जतन केलेला भाव उपलब्ध नाही",
    remove: "काढा",
    save: "बाजार जतन करा",
    limit: "चार बाजार जतन केले. आणखी एकासाठी एक तारा काढा.",
    change: "पासून बदल",
    unit: "प्रति",
  },
};
function savedLabel(key: string) {
  try {
    const arr = JSON.parse(key);
    if (Array.isArray(arr))
      return [arr[0], arr[3], arr[4]]
        .filter((x) => typeof x === "string")
        .join(" · ");
  } catch {}
  return "—";
}
export function PriceBoard({
  observations,
  demo,
}: {
  observations: MandiObservation[];
  demo: boolean;
}) {
  const { locale, dict } = useI18n();
  const copy = text[locale];
  const voice = useSpeechVoice(locale);
  const { pinned, toggle, failed } = useMarkets();
  const [kg, setKg] = useState(true);
  const [district, setDistrict] = useState("");
  useEffect(() => {
    try {
      setDistrict(localStorage.getItem("km-district") ?? "");
    } catch {}
    const update = (e: Event) => setDistrict((e as CustomEvent<string>).detail);
    window.addEventListener("km-place", update);
    return () => window.removeEventListener("km-place", update);
  }, []);
  const rows = homePrices(
    observations,
    pinned,
    findDistrictBySlug(district)?.name ?? "",
  );
  const missing = pinned.filter(
    (key) => !observations.some((r) => mandiSeriesKey(r) === key),
  );
  const unit = kg ? dict.market.unitKg : dict.market.unitQuintal;
  const amount = (n: number) => formatInr(n / (kg ? 100 : 1), locale);
  const date = (day: string) =>
    new Date(day + "T00:00:00Z").toLocaleDateString(locale + "-IN", {
      day: "numeric",
      month: "short",
      year: "2-digit",
      timeZone: "Asia/Kolkata",
    });
  const speech = rows
    .map(({ now: r }) =>
      [
        r.cropNames[locale],
        localizePlace(r.market, locale),
        date(r.sourceDate),
        amount(r.modalPricePerQuintal),
        copy.unit,
        unit,
      ].join(" "),
    )
    .join(". ");
  return (
    <section className="farm-panel">
      <div className="farm-title">
        <h2>{copy.title}</h2>
        {voice.ttsSupported && (
          <button
            className="read-prices"
            aria-label={
              voice.isSpeaking ? dict.voice.stopAudio : dict.voice.listenAnswer
            }
            onClick={() =>
              voice.isSpeaking
                ? voice.stopSpeaking()
                : voice.speak((demo ? copy.demo + ". " : "") + speech)
            }
          >
            {voice.isSpeaking ? <Square size={15} /> : <Volume2 size={19} />}
          </button>
        )}
        <Link href="/rates">
          {copy.all}
          <ArrowRight size={16} />
        </Link>
      </div>
      <div className="rate-tools">
        <span className={demo ? "sample" : ""}>
          {demo ? copy.demo : "AGMARKNET"}
        </span>
        <div>
          {[true, false].map((v) => (
            <button
              key={String(v)}
              aria-pressed={v === kg}
              onClick={() => {
                voice.stopSpeaking();
                setKg(v);
              }}
            >
              ₹ / {v ? dict.market.unitKg : dict.market.unitQuintal}
            </button>
          ))}
        </div>
      </div>
      {rows.map(({ key, now: r, previous }) => {
        const delta = previous
          ? r.modalPricePerQuintal - previous.modalPricePerQuintal
          : 0;
        const selected = pinned.includes(key);
        return (
          <div className="price-line" key={key}>
            <Link
              href={
                "/rates?" +
                new URLSearchParams({ crop: r.cropSlug, series: key })
              }
            >
              <CropVisual
                cropSlug={r.cropSlug}
                category="other"
                className="price-image"
              />
              <div className="min-w-0">
                <b>{r.cropNames[locale]}</b>
                <small>
                  {localizePlace(r.market, locale)} ·{" "}
                  {localizeVariety(r.variety, locale)}
                </small>
              </div>
              <div className="price-value">
                <b>{amount(r.modalPricePerQuintal)}</b>
                <small>{date(r.sourceDate)}</small>
              </div>
              {previous && delta !== 0 ? (
                <span
                  className={delta > 0 ? "gain" : "loss"}
                  title={copy.change + " " + date(previous.sourceDate)}
                >
                  {delta > 0 ? (
                    <TrendingUp size={16} />
                  ) : (
                    <TrendingDown size={16} />
                  )}
                  {delta > 0 ? "+" : "−"}
                  {amount(Math.abs(delta))}
                </span>
              ) : (
                <span className="flat">—</span>
              )}
            </Link>
            <button
              className="save-market"
              aria-pressed={selected}
              disabled={!selected && pinned.length === 4}
              aria-label={(selected ? copy.remove : copy.save) + " " + r.market}
              onClick={() => toggle(key)}
            >
              <Star size={20} fill={selected ? "currentColor" : "none"} />
            </button>
          </div>
        );
      })}
      {missing.map((key) => (
        <p className="text-sm" key={key}>
          {copy.missing} · {savedLabel(key)}{" "}
          <button className="min-h-11 underline" onClick={() => toggle(key)}>
            {copy.remove}
          </button>
        </p>
      ))}
      {pinned.length === 4 && <p className="text-sm">{copy.limit}</p>}
      {failed && <p role="alert">{storageError[locale]}</p>}
    </section>
  );
}

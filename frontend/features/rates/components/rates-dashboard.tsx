"use client";

import { useSpeechVoice } from "@frontend/features/voice/use-speech-voice";
import { useMarkets, usePriceAlerts, storageError } from "@frontend/features/farm/use-farm";
import { Bell, Volume2, Star } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AlertTriangle, Calculator, ExternalLink } from "lucide-react";
import { Badge } from "@frontend/components/ui/badge";
import { Button, buttonClasses } from "@frontend/components/ui/button";
import { Card, CardTitle } from "@frontend/components/ui/card";
import { ShareWhatsAppButton } from "@frontend/components/ui/share-whatsapp-button";
import { LoadingSkeleton } from "@frontend/components/ui/states";
import { useI18n } from "@frontend/i18n/provider";
import {
  localizePlace,
  localizeState,
  localizeVariety,
} from "@frontend/i18n/localize-geo";
import { formatInr } from "@backend/domain/marketplace";
import {
  computePriorObservedChange,
  mandiHistory,
  mandiSeriesKey,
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
  requestedCrop,
  requestedSeries,
  source,
}: {
  requestedCrop?: string;
  requestedSeries?: string;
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

  const [selectedCrop, setSelectedCrop] = useState(
    requestedCrop
      ? (crops.find((c) => c.slug === requestedCrop)?.slug ?? "")
      : (crops[0]?.slug ?? ""),
  );
  const [rangeDays, setRangeDays] = useState<7 | 30>(30);
  const [selectedState, setSelectedState] = useState("");

  const { pinned, toggle, failed } = useMarkets();
  const { alerts, setAlert } = usePriceAlerts();
  const [targetInput, setTargetInput] = useState("");
  const [targetDirection, setTargetDirection] = useState<"above" | "below">("above");
  const [series, setSeries] = useState(requestedSeries ?? "");
  const availableStates = useMemo(() => {
    const set = new Set<string>();
    for (const row of observations) {
      if (row.cropSlug === selectedCrop && row.state) set.add(row.state);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [observations, selectedCrop]);

  const options = useMemo(() => {
    const byMarket = new Map<string, MandiObservation>();
    for (const row of observations) {
      if (row.cropSlug !== selectedCrop) continue;
      if (selectedState && row.state !== selectedState) continue;
      const key = mandiSeriesKey(row);
      if ((byMarket.get(key)?.sourceDate ?? "") < row.sourceDate)
        byMarket.set(key, row);
    }
    return [...byMarket].sort(([, a], [, b]) =>
      b.sourceDate.localeCompare(a.sourceDate),
    );
  }, [observations, selectedCrop, selectedState]);
  const stale = !!series && !options.some(([key]) => key === series);
  const active = stale ? "" : series || options[0]?.[0] || "";
  const saved = pinned.includes(active);
  const full = !saved && pinned.length >= 4;
  const filtered = useMemo(
    () => mandiHistory(observations, active, rangeDays),
    [observations, active, rangeDays],
  );
  const voice = useSpeechVoice(locale);
  const labels = {
    en: [
      "Market and variety",
      "Listen",
      "Stop",
      "Sample price only",
      "per kilogram",
    ],
    hi: [
      "मंडी और किस्म",
      "भाव सुनें",
      "रोकें",
      "यह सिर्फ़ नमूना है",
      "प्रति किलो",
    ],
    mr: [
      "बाजार आणि वाण",
      "भाव ऐका",
      "थांबा",
      "हा फक्त नमुना आहे",
      "प्रति किलो",
    ],
  }[locale];

  const latest = filtered[filtered.length - 1] ?? null;
  const priorChange = computePriorObservedChange(filtered);
  const activeAlert = active ? alerts[active] ?? null : null;
  const alertTriggered = Boolean(
    latest &&
      activeAlert &&
      ((activeAlert.direction === "above" &&
        latest.modalPricePerQuintal >= activeAlert.target) ||
        (activeAlert.direction === "below" &&
          latest.modalPricePerQuintal <= activeAlert.target)),
  );
  const alertCopy = {
    en: {
      title: "Price alert",
      above: "Goes above",
      below: "Drops below",
      save: "Save alert",
      remove: "Remove alert",
      placeholder: "Target ₹/quintal",
      active: "Alert set",
      triggeredAbove: "Target reached! Current price is at or above",
      triggeredBelow: "Price drop alert! Current price is at or below",
    },
    hi: {
      title: "भाव अलर्ट",
      above: "से ऊपर जाए",
      below: "से नीचे आए",
      save: "अलर्ट सेव करें",
      remove: "अलर्ट हटाएँ",
      placeholder: "लक्ष्य ₹/क्विंटल",
      active: "अलर्ट सक्रिय",
      triggeredAbove: "लक्ष्य पूरा! मौजूदा भाव इस स्तर पर या ऊपर है:",
      triggeredBelow: "गिरावट अलर्ट! मौजूदा भाव इस स्तर पर या नीचे है:",
    },
    mr: {
      title: "भाव अलर्ट",
      above: "पेक्षा जास्त झाला",
      below: "पेक्षा कमी झाला",
      save: "अलर्ट जतन करा",
      remove: "अलर्ट काढा",
      placeholder: "लक्ष्य ₹/क्विंटल",
      active: "अलर्ट सुरू आहे",
      triggeredAbove: "लक्ष्य पूर्ण! सध्याचा भाव या पातळीवर किंवा वर आहे:",
      triggeredBelow: "भाव घसरण अलर्ट! सध्याचा भाव या पातळीवर किंवा खाली आहे:",
    },
  }[locale];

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
          <AlertTriangle
            className="mt-0.5 h-5 w-5 shrink-0"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold">{dict.rates.demoBannerTitle}</p>
            <p className="mt-0.5 text-foreground/85">
              {dict.rates.demoBannerBody}
            </p>
          </div>
        </div>
      ) : null}

      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="rates-crop"
            className="text-sm font-medium text-foreground"
          >
            {dict.rates.cropLabel}
          </label>
          <select
            id="rates-crop"
            value={selectedCrop}
            onChange={(e) => {
              voice.stopSpeaking();
              setSeries("");
              setSelectedState("");
              setSelectedCrop(e.target.value);
            }}
            className="min-h-[44px] w-full rounded-xl border border-border bg-background px-4 py-2 text-sm font-medium text-foreground sm:w-auto sm:min-w-[180px]"
          >
            {!selectedCrop && (
              <option disabled value="">
                {dict.rates.cropLabel}
              </option>
            )}
            {crops.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.names[locale]}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="rates-state"
            className="text-sm font-medium text-foreground"
          >
            {dict.market.stateLabel}
          </label>
          <select
            id="rates-state"
            value={selectedState}
            onChange={(e) => {
              voice.stopSpeaking();
              setSeries("");
              setSelectedState(e.target.value);
            }}
            className="min-h-[44px] w-full rounded-xl border border-border bg-background px-4 py-2 text-sm font-medium text-foreground sm:w-auto sm:min-w-[160px]"
          >
            <option value="">{dict.market.allStates}</option>
            {availableStates.map((st) => (
              <option key={st} value={st}>
                {localizeState(st, locale)}
              </option>
            ))}
          </select>
        </div>

        <label className="grid min-w-0 flex-1 gap-1.5 text-sm font-medium">
          {labels[0]}
          <select
            id="rates-market"
            className="min-h-11 w-full min-w-0 rounded-xl border border-border bg-background px-3"
            value={active}
            onChange={(e) => {
              voice.stopSpeaking();
              setSeries(e.target.value);
            }}
          >
            {stale && (
              <option disabled value="">
                {dict.common.notAvailable}
              </option>
            )}
            {options.map(([key, row]) => (
              <option key={key} value={key}>
                {localizePlace(row.market, locale)},{" "}
                {localizePlace(row.district, locale)},{" "}
                {localizeState(row.state, locale)} ·{" "}
                {localizeVariety(row.variety, locale)}
              </option>
            ))}
          </select>
        </label>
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

      {!selectedCrop && (
        <p role="status" className="rounded-2xl bg-weather-bg p-4 font-medium">
          {
            {
              en: "No prices for that crop in this feed. Choose another crop or check eNAM.",
              hi: "इस फसल के भाव नहीं मिले। दूसरी फसल चुनें या eNAM पर देखें।",
              mr: "या पिकाचे भाव मिळाले नाहीत. दुसरे पीक निवडा किंवा eNAM वर पाहा.",
            }[locale]
          }
        </p>
      )}
      {stale && selectedCrop && (
        <p role="status">
          {
            {
              en: "That market is unavailable. Choose another market above.",
              hi: "इस मंडी का भाव नहीं मिला। ऊपर दूसरी मंडी चुनें।",
              mr: "या बाजाराचा भाव मिळाला नाही. वर दुसरा बाजार निवडा.",
            }[locale]
          }
        </p>
      )}
      {latest && (
        <div className="plan-links">
          <button
            disabled={full}
            aria-pressed={saved}
            onClick={() => toggle(active)}
          >
            <Star size={18} fill={saved ? "currentColor" : "none"} />
            {full
              ? {
                  en: "Four markets saved. Remove one on Home.",
                  hi: "चार मंडियाँ सेव हैं। होम पर एक हटाएँ।",
                  mr: "चार बाजार जतन केले. मुख्यपृष्ठावर एक काढा.",
                }[locale]
              : saved
                ? {
                    en: "Saved on Home · Remove",
                    hi: "होम पर सेव है · हटाएँ",
                    mr: "मुख्यपृष्ठावर जतन केले · काढा",
                  }[locale]
                : {
                    en: "Save this market on Home",
                    hi: "मंडी होम पर सेव करें",
                    mr: "मुख्यपृष्ठावर बाजार जतन करा",
                  }[locale]}
          </button>
          {failed && <p role="alert">{storageError[locale]}</p>}
        </div>
      )}
      {latest ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <p className="text-xs font-medium text-muted">
              {dict.rates.latestModal} ({localizePlace(latest.market, locale)},{" "}
              {latest.sourceDate})
            </p>
            <div className="mt-1 flex items-center gap-2">
              <p className="text-3xl font-bold text-primary">
                {formatInr(latest.modalPricePerQuintal, locale)}
              </p>
              <span className="text-sm text-muted">
                /{dict.market.unitQuintal}
              </span>
              {latest.isDemo ? (
                <Badge variant="accent">{dict.market.demoBadge}</Badge>
              ) : null}
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <strong>
                {formatInr(latest.modalPricePerQuintal / 100, locale)}{" "}
                {labels[4]}
              </strong>
              {voice.ttsSupported && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    className="flex min-h-11 items-center gap-2 rounded-xl bg-weather-bg px-4 font-semibold text-primary"
                    onClick={() =>
                      voice.isSpeaking
                        ? voice.stopSpeaking()
                        : voice.speak(
                            [
                              latest.isDemo ? labels[3] : "",
                              latest.cropNames[locale],
                              localizePlace(latest.market, locale),
                              localizeVariety(latest.variety, locale),
                              latest.sourceDate,
                              formatInr(
                                latest.modalPricePerQuintal / 100,
                                locale,
                              ),
                              labels[4],
                            ].join(" "),
                          )
                    }
                  >
                    <Volume2 size={18} />
                    {voice.isSpeaking ? labels[2] : labels[1]}
                  </button>
                  <ShareWhatsAppButton
                    message={`${latest.cropNames[locale]} — ${localizePlace(latest.market, locale)} (${latest.sourceDate})\n${formatInr(latest.modalPricePerQuintal, locale)}/${dict.market.unitQuintal} (${formatInr(latest.modalPricePerQuintal / 100, locale)}/${dict.market.unitKg})\nhttps://kisanmitra12-eta.vercel.app/rates?crop=${encodeURIComponent(latest.cropSlug)}`}
                  />
                </div>
              )}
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

      {latest && active ? (
        <Card className="space-y-3 border-primary/20 bg-weather-bg/60">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Bell className="h-4 w-4 text-primary" aria-hidden="true" />
              {alertCopy.title} · {localizePlace(latest.market, locale)}
            </p>
            {activeAlert ? (
              <Badge variant={alertTriggered ? "accent" : "primary"}>
                {alertCopy.active}:{" "}
                {activeAlert.direction === "above" ? "≥" : "≤"}{" "}
                {formatInr(activeAlert.target, locale)}/{dict.market.unitQuintal}
              </Badge>
            ) : null}
          </div>

          {alertTriggered && activeAlert ? (
            <div
              role="status"
              className="rounded-xl border border-harvest bg-harvest/20 px-3.5 py-2.5 text-sm font-semibold text-heading"
            >
              {activeAlert.direction === "above"
                ? alertCopy.triggeredAbove
                : alertCopy.triggeredBelow}{" "}
              {formatInr(activeAlert.target, locale)}/{dict.market.unitQuintal}
            </div>
          ) : null}

          <form
            className="flex flex-col gap-2 sm:flex-row sm:items-center"
            onSubmit={(e) => {
              e.preventDefault();
              const val = Number(targetInput);
              if (!Number.isFinite(val) || val <= 0) return;
              setAlert(active, { target: val, direction: targetDirection });
              setTargetInput("");
            }}
          >
            <select
              aria-label={alertCopy.title}
              value={targetDirection}
              onChange={(e) =>
                setTargetDirection(e.target.value as "above" | "below")
              }
              className="min-h-[42px] rounded-xl border border-border bg-surface px-3 text-sm text-foreground"
            >
              <option value="above">{alertCopy.above}</option>
              <option value="below">{alertCopy.below}</option>
            </select>
            <input
              type="number"
              min="1"
              step="1"
              value={targetInput}
              onChange={(e) => setTargetInput(e.target.value)}
              placeholder={alertCopy.placeholder}
              className="min-h-[42px] flex-1 rounded-xl border border-border bg-surface px-3.5 text-sm text-foreground"
            />
            <div className="flex gap-2">
              <Button type="submit" size="md" variant="primary">
                {alertCopy.save}
              </Button>
              {activeAlert ? (
                <Button
                  type="button"
                  size="md"
                  variant="secondary"
                  onClick={() => setAlert(active, null)}
                >
                  {alertCopy.remove}
                </Button>
              ) : null}
            </div>
          </form>
        </Card>
      ) : null}

      {filtered.length > 1 && (
        <Card className="space-y-4">
          <CardTitle>{dict.rates.title}</CardTitle>
          <LazyRatesTrendChart
            data={filtered}
            minLabel={dict.rates.minLabel}
            modalLabel={dict.rates.modalLabel}
            maxLabel={dict.rates.maxLabel}
          />
        </Card>
      )}

      {latest && (
        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto px-4 py-4 sm:px-6">
            <table className="w-full min-w-[420px] text-left text-sm">
              <thead className="border-b border-border text-xs uppercase text-muted">
                <tr>
                  <th className="whitespace-nowrap py-2 pr-3">
                    {dict.rates.dateLabel}
                  </th>
                  <th className="whitespace-nowrap py-2 pr-3">
                    {dict.rates.marketLabel}
                  </th>
                  <th className="whitespace-nowrap py-2 pr-3 text-right">
                    {dict.rates.minLabel}
                  </th>
                  <th className="whitespace-nowrap py-2 pr-3 text-right">
                    {dict.rates.modalLabel}
                  </th>
                  <th className="whitespace-nowrap py-2 text-right">
                    {dict.rates.maxLabel}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {[...filtered].reverse().map((row) => (
                  <tr key={row.id}>
                    <td className="whitespace-nowrap py-2.5 pr-3 text-foreground">
                      {row.sourceDate}
                    </td>
                    <td className="py-2.5 pr-3 text-muted">
                      {localizePlace(row.market, locale)}
                    </td>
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
      )}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  MessageCircle,
  Mic,
  MicOff,
  ShieldCheck,
  Square,
  Trash2,
  Volume2,
} from "lucide-react";
import { BrandLeafIcon } from "@frontend/components/layout/brand-logo";
import { Button, buttonClasses } from "@frontend/components/ui/button";
import { Card, CardDescription, CardTitle } from "@frontend/components/ui/card";
import { useI18n } from "@frontend/i18n/provider";
import { useSpeechVoice } from "@frontend/features/voice/use-speech-voice";
import { useVoiceContext } from "@frontend/features/voice/voice-context";
import { CROP_GUIDES } from "@backend/data/guides-catalog";
import { validateListingImageFile } from "@backend/validation/listing";
import {
  buildPreliminaryObservation,
  getSymptomLabel,
  SYMPTOM_KEYS,
  type CropDoctorObservationResult,
  type SymptomKey,
} from "@backend/features/doctor/symptoms";
import {
  createHealthLogEntry,
  HEALTH_HISTORY_STORAGE_KEY,
  type CropHealthLogEntry,
} from "@backend/domain/health-history";

const CUSTOM_CROP_VALUE = "other";

const EXTRA_DOCTOR_CROPS: Array<{
  slug: string;
  group: "veg" | "fruit" | "field";
  name: Record<"en" | "hi" | "mr", string>;
}> = [
  { slug: "potato", group: "veg", name: { en: "Potato", hi: "आलू", mr: "बटाटा" } },
  { slug: "chilli", group: "veg", name: { en: "Green Chilli", hi: "हरी मिर्च", mr: "हिरवी मिरची" } },
  { slug: "brinjal", group: "veg", name: { en: "Brinjal (Eggplant)", hi: "बैंगन", mr: "वांगी" } },
  { slug: "cabbage", group: "veg", name: { en: "Cabbage", hi: "पत्तागोभी", mr: "कोबी" } },
  { slug: "cauliflower", group: "veg", name: { en: "Cauliflower", hi: "फूलगोभी", mr: "फ्लॉवर" } },
  { slug: "okra", group: "veg", name: { en: "Okra (Bhindi)", hi: "भिंडी", mr: "भेंडी" } },
  { slug: "garlic", group: "veg", name: { en: "Garlic", hi: "लहसुन", mr: "लसूण" } },
  { slug: "ginger", group: "veg", name: { en: "Ginger", hi: "अदरक", mr: "आले" } },
  { slug: "cucumber", group: "veg", name: { en: "Cucumber", hi: "खीरा / ककड़ी", mr: "काकडी" } },
  { slug: "bitter-gourd", group: "veg", name: { en: "Bitter Gourd", hi: "करेला", mr: "कारले" } },
  { slug: "bottle-gourd", group: "veg", name: { en: "Bottle Gourd", hi: "लौकी", mr: "दुधी भोपळा" } },
  { slug: "carrot", group: "veg", name: { en: "Carrot", hi: "गाजर", mr: "गाजर" } },
  { slug: "peas", group: "veg", name: { en: "Peas", hi: "मटर", mr: "मटार" } },
  { slug: "spinach", group: "veg", name: { en: "Spinach", hi: "पालक", mr: "पालक" } },
  { slug: "coriander", group: "veg", name: { en: "Coriander", hi: "धनिया", mr: "कोथिंबीर" } },
  { slug: "banana", group: "fruit", name: { en: "Banana", hi: "केला", mr: "केळी" } },
  { slug: "grapes", group: "fruit", name: { en: "Grapes", hi: "अंगूर", mr: "द्राक्षे" } },
  { slug: "pomegranate", group: "fruit", name: { en: "Pomegranate", hi: "अनार", mr: "डाळिंब" } },
  { slug: "mango", group: "fruit", name: { en: "Mango", hi: "आम", mr: "आंबा" } },
  { slug: "sugarcane", group: "field", name: { en: "Sugarcane", hi: "गन्ना", mr: "ऊस" } },
  { slug: "maize", group: "field", name: { en: "Maize (Corn)", hi: "मक्का", mr: "मका" } },
];

const GUIDE_SLUGS = new Set(CROP_GUIDES.map((g) => g.slug));

const GUIDE_GROUP_MAP: Record<string, "veg" | "fruit" | "field"> = {
  onion: "veg",
  tomato: "veg",
  wheat: "field",
  soybean: "field",
  cotton: "field",
  rice: "field",
};

const DOCTOR_CROP_OPTIONS = [
  ...CROP_GUIDES.map((g) => ({
    slug: g.slug,
    group: GUIDE_GROUP_MAP[g.slug] ?? "field",
    name: g.name,
  })),
  ...EXTRA_DOCTOR_CROPS,
];

const GROUP_LABELS = {
  veg: { en: "Vegetables", hi: "सब्ज़ियाँ", mr: "भाज्या" },
  fruit: { en: "Fruits", hi: "फल", mr: "फळे" },
  field: { en: "Field Crops", hi: "मुख्य फसलें", mr: "मुख्य पिके" },
  other: { en: "Other", hi: "अन्य", mr: "इतर" },
} as const;

const DOCTOR_EXTRA = {
  en: {
    otherCropOption: "Other crop (type name)",
    customCropLabel: "Enter crop name",
    customCropPlaceholder: "e.g. Watermelon, Turmeric, Drumstick…",
    problemLabel: "Describe other problem (optional)",
    problemPlaceholder:
      "Write what you see on the plant in English, Hindi, or Marathi…",
    analyzingLabel: "Analyzing…",
    speakProblem: "Speak problem",
    stopMic: "Stop mic",
    photoErrFallback: "Could not analyze right now. Please try again.",
    networkErrFallback: "Network error while checking crop. Please try again.",
    askFollowUp: "Ask follow-up in Assistant",
    assistantReplyTitle: "KisanMitra Assistant Advice",
  },
  hi: {
    otherCropOption: "अन्य फसल (नाम लिखें)",
    customCropLabel: "फसल का नाम लिखें",
    customCropPlaceholder: "जैसे: तरबूज, हल्दी, सहजन…",
    problemLabel: "अन्य समस्या लिखें (वैकल्पिक)",
    problemPlaceholder: "पौधे में जो दिक्कत दिख रही है उसे लिखें…",
    analyzingLabel: "जाँच हो रही है…",
    speakProblem: "बोलकर बताएँ",
    stopMic: "माइक रोकें",
    photoErrFallback: "अभी जाँच नहीं हो सकी। कृपया फिर से कोशिश करें।",
    networkErrFallback: "नेटवर्क समस्या। कृपया दोबारा प्रयास करें।",
    askFollowUp: "सहायक से आगे पूछें",
    assistantReplyTitle: "KisanMitra सहायक की सलाह",
  },
  mr: {
    otherCropOption: "इतर पीक (नाव लिहा)",
    customCropLabel: "पिकाचे नाव लिहा",
    customCropPlaceholder: "उदा.: कलिंगड, हळद, शेवगा…",
    problemLabel: "इतर समस्या लिहा (ऐच्छिक)",
    problemPlaceholder: "रोपावर दिसणारी समस्या तुमच्या शब्दांत लिहा…",
    analyzingLabel: "तपासत आहे…",
    speakProblem: "बोलून सांगा",
    stopMic: "माईक थांबवा",
    photoErrFallback: "सध्या तपासणी होऊ शकली नाही. कृपया पुन्हा प्रयत्न करा.",
    networkErrFallback: "नेटवर्क अडचण आली. कृपया पुन्हा प्रयत्न करा.",
    askFollowUp: "सहायकाकडे पुढे विचारा",
    assistantReplyTitle: "KisanMitra सहायकाचा सल्ला",
  },
} as const;

export function CropDoctorView({ visionConfigured,initialCrop }: { visionConfigured: boolean;initialCrop?:string }) {
  const { locale, dict } = useI18n();
  const extra = DOCTOR_EXTRA[locale];
  const voice = useSpeechVoice(locale);
  const { setChatbotMicActive } = useVoiceContext();
  const [cropSlug, setCropSlug] = useState(initialCrop??"onion");
  const [customCropName, setCustomCropName] = useState("");
  const [problemDescription, setProblemDescription] = useState("");
  const [selectedSymptoms, setSelectedSymptoms] = useState<SymptomKey[]>([]);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [photoName, setPhotoName] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<CropDoctorObservationResult | null>(null);
  const [savedLog, setSavedLog] = useState(false);

  useEffect(() => {
    setChatbotMicActive(voice.isListening);
    return () => setChatbotMicActive(false);
  }, [voice.isListening, setChatbotMicActive]);

  useEffect(() => {
    return () => {
      if (photoUrl) URL.revokeObjectURL(photoUrl);
    };
  }, [photoUrl]);

  function handlePhotoChange(event: React.ChangeEvent<HTMLInputElement>) {
    setPhotoError(null);
    const file = event.target.files?.[0];
    if (!file) return;
    const check = validateListingImageFile(file);
    if (!check.ok) {
      setPhotoError(check.message);
      event.target.value = "";
      return;
    }
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    setPhotoFile(file);
    setPhotoUrl(URL.createObjectURL(file));
    setPhotoName(file.name);
    event.target.value = "";
  }

  function handleRemovePhoto() {
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    setPhotoFile(null);
    setPhotoUrl(null);
    setPhotoName(null);
  }

  function toggleSymptom(key: SymptomKey) {
    setSelectedSymptoms((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  }

  async function handleAnalyze() {
    setSavedLog(false);
    setPhotoError(null);

    if (
      visionConfigured &&
      (photoFile || problemDescription.trim().length > 0 || selectedSymptoms.length > 0)
    ) {
      setAnalyzing(true);
      try {
        const fd = new FormData();
        if (photoFile) {
          fd.set("image", photoFile);
        }
        fd.set("cropSlug", cropSlug);
        if (cropSlug === CUSTOM_CROP_VALUE && customCropName.trim()) {
          fd.set("customCropName", customCropName.trim());
        }
        if (problemDescription.trim()) {
          fd.set("problemDescription", problemDescription.trim());
        }
        fd.set("locale", locale);
        fd.set("symptoms", JSON.stringify(selectedSymptoms));

        const res = await fetch("/api/assistant/vision", {
          method: "POST",
          body: fd,
        });
        const json = (await res.json()) as {
          ok: boolean;
          result?: CropDoctorObservationResult;
          message?: string;
        };
        if (!res.ok || !json.ok || !json.result) {
          setPhotoError(json.message ?? extra.photoErrFallback);
          return;
        }
        setResult({
          ...json.result,
          guideHref: GUIDE_SLUGS.has(json.result.cropSlug)
            ? `/guide/${json.result.cropSlug}`
            : "/guide",
        });
      } catch {
        setPhotoError(extra.networkErrFallback);
      } finally {
        setAnalyzing(false);
      }
      return;
    }

    const base = buildPreliminaryObservation({
      cropSlug: cropSlug === CUSTOM_CROP_VALUE ? "onion" : cropSlug,
      symptoms: selectedSymptoms,
      locale,
    });
    const extraTraits = problemDescription.trim()
      ? [
          ...(cropSlug === CUSTOM_CROP_VALUE && customCropName.trim()
            ? [customCropName.trim()]
            : []),
          problemDescription.trim(),
          ...base.observedTraits,
        ]
      : base.observedTraits;

    setResult({
      ...base,
      cropSlug,
      observedTraits: extraTraits,
      guideHref: cropSlug === CUSTOM_CROP_VALUE ? "/guide" : base.guideHref,
    });
  }

  function handleSaveLog() {
    if (!result) return;
    const entry = createHealthLogEntry({
      cropSlug: result.cropSlug,
      symptoms: selectedSymptoms,
      notes: result.observedTraits.join(", "),
    });
    try {
      const existingRaw = window.localStorage.getItem(HEALTH_HISTORY_STORAGE_KEY);
      const existing = existingRaw
        ? (JSON.parse(existingRaw) as CropHealthLogEntry[])
        : [];
      const next = [entry, ...(Array.isArray(existing) ? existing : [])];
      window.localStorage.setItem(HEALTH_HISTORY_STORAGE_KEY, JSON.stringify(next));
      setSavedLog(true);
    } catch {
      // ignore quota error
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        href="/assistant"
        className={buttonClasses({ variant: "ghost", className: "-ml-2" })}
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {dict.doctor.backToAssistant}
      </Link>

      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {dict.doctor.title}
        </h1>
        <p className="mt-1.5 text-base text-muted">{dict.doctor.subtitle}</p>
      </div>

      {!visionConfigured ? (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-accent/50 bg-accent/15 p-4 text-sm text-foreground"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">{dict.doctor.notConfiguredTitle}</p>
            <p className="mt-0.5 text-foreground/85">
              {dict.doctor.notConfiguredBody}
            </p>
          </div>
        </div>
      ) : null}

      <Card className="space-y-5">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="doctor-crop" className="text-sm font-medium text-foreground">
            {dict.doctor.cropLabel}
          </label>
          <select
            id="doctor-crop"
            value={cropSlug}
            onChange={(e) => setCropSlug(e.target.value)}
            className="min-h-[46px] w-full rounded-xl border border-border bg-background px-4 pr-10 py-2 text-base text-foreground focus:border-primary focus:outline-none sm:max-w-xs"
          >
            <optgroup label={GROUP_LABELS.veg[locale]}>
              {DOCTOR_CROP_OPTIONS.filter((g) => g.group === "veg").map((g) => (
                <option key={g.slug} value={g.slug}>
                  {g.name[locale]}
                </option>
              ))}
            </optgroup>
            <optgroup label={GROUP_LABELS.fruit[locale]}>
              {DOCTOR_CROP_OPTIONS.filter((g) => g.group === "fruit").map((g) => (
                <option key={g.slug} value={g.slug}>
                  {g.name[locale]}
                </option>
              ))}
            </optgroup>
            <optgroup label={GROUP_LABELS.field[locale]}>
              {DOCTOR_CROP_OPTIONS.filter((g) => g.group === "field").map((g) => (
                <option key={g.slug} value={g.slug}>
                  {g.name[locale]}
                </option>
              ))}
            </optgroup>
            <optgroup label={GROUP_LABELS.other[locale]}>
              <option value={CUSTOM_CROP_VALUE}>{extra.otherCropOption}</option>
            </optgroup>
          </select>

          {cropSlug === CUSTOM_CROP_VALUE ? (
            <div className="mt-2 flex flex-col gap-1.5">
              <label
                htmlFor="doctor-custom-crop"
                className="text-sm font-medium text-foreground"
              >
                {extra.customCropLabel}
              </label>
              <input
                id="doctor-custom-crop"
                type="text"
                value={customCropName}
                onChange={(e) => setCustomCropName(e.target.value)}
                placeholder={extra.customCropPlaceholder}
                maxLength={80}
                className="min-h-[46px] w-full rounded-xl border border-border bg-background px-4 py-2 text-base text-foreground placeholder:text-muted/80 sm:max-w-md"
              />
            </div>
          ) : null}
        </div>

        <div className="space-y-2">
          <label htmlFor="doctor-photo" className="block text-sm font-medium text-foreground">
            {dict.doctor.photoLabel}
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <label
              htmlFor="doctor-photo"
              className={buttonClasses({ variant: "secondary", size: "md" })}
            >
              <Camera className="h-4 w-4" aria-hidden="true" />
              {dict.doctor.uploadButton}
            </label>
            <input
              id="doctor-photo"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePhotoChange}
              className="sr-only"
            />
            {photoName ? (
              <span className="text-sm text-muted">{photoName}</span>
            ) : null}
          </div>
          {photoError ? (
            <p role="alert" className="text-sm font-medium text-danger">
              {photoError}
            </p>
          ) : null}
          {photoUrl ? (
            <div className="mt-2 inline-block overflow-hidden rounded-2xl border border-border bg-background">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photoUrl}
                alt={photoName ?? "Crop preview"}
                className="h-48 w-auto object-cover"
              />
              <button
                type="button"
                onClick={handleRemovePhoto}
                className="flex w-full items-center justify-center gap-1.5 py-2 text-xs font-semibold text-danger hover:bg-danger/10"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                {dict.doctor.removePhoto}
              </button>
            </div>
          ) : null}
        </div>

        <fieldset className="space-y-2">
          <legend className="text-sm font-medium text-foreground">
            {dict.doctor.symptomsLabel}
          </legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {SYMPTOM_KEYS.map((key) => (
              <label
                key={key}
                className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border border-border px-3 py-2 text-sm text-foreground hover:bg-background"
              >
                <input
                  type="checkbox"
                  checked={selectedSymptoms.includes(key)}
                  onChange={() => toggleSymptom(key)}
                  className="h-5 w-5 accent-primary"
                />
                <span>{getSymptomLabel(key, locale)}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="doctor-problem-notes"
              className="text-sm font-medium text-foreground"
            >
              {extra.problemLabel}
            </label>
            {voice.sttSupported ? (
              <button
                type="button"
                onClick={() => {
                  if (voice.isListening) {
                    voice.stopListening();
                  } else {
                    voice.startListening((spoken) => {
                      setProblemDescription(spoken);
                    });
                  }
                }}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors ${
                  voice.isListening
                    ? "border-danger bg-danger text-white"
                    : "border-primary/25 bg-weather-bg text-primary hover:bg-primary hover:text-white"
                }`}
              >
                {voice.isListening ? (
                  <>
                    <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
                    {extra.stopMic}
                  </>
                ) : (
                  <>
                    <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                    {extra.speakProblem}
                  </>
                )}
              </button>
            ) : null}
          </div>
          {voice.voiceError ? (
            <p role="alert" className="text-xs text-danger">
              {voice.voiceError}
            </p>
          ) : null}
          <textarea
            id="doctor-problem-notes"
            rows={3}
            value={problemDescription}
            onChange={(e) => setProblemDescription(e.target.value)}
            placeholder={extra.problemPlaceholder}
            maxLength={500}
            className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-base text-foreground placeholder:text-muted/80 focus:border-primary focus:outline-none"
          />
        </div>

        <Button
          type="button"
          size="lg"
          disabled={analyzing}
          onClick={() => void handleAnalyze()}
        >
          {analyzing ? extra.analyzingLabel : dict.doctor.analyzeButton}
        </Button>
      </Card>

      {result ? (
        <Card className="space-y-4 rounded-[18px] border-primary/25 bg-surface shadow-[0_2px_10px_rgba(20,53,31,0.06)]">
          {/* Assistant Bubble Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-weather-bg text-primary">
                <BrandLeafIcon className="h-4 w-5 text-primary" />
              </span>
              <CardTitle className="font-serif text-lg text-heading">
                {extra.assistantReplyTitle}
              </CardTitle>
            </div>
            {voice.ttsSupported ? (
              <button
                type="button"
                onClick={() => {
                  if (voice.isSpeaking) {
                    voice.stopSpeaking();
                    return;
                  }
                  const speechText = [
                    result.observedTraits.join(". "),
                    result.possibleCauses.length > 0
                      ? `${dict.doctor.causesHeading}: ${result.possibleCauses.join(". ")}`
                      : "",
                    result.safeNextSteps.length > 0
                      ? `${dict.doctor.stepsHeading}: ${result.safeNextSteps.join(". ")}`
                      : "",
                    result.uncertaintyNote,
                  ]
                    .filter(Boolean)
                    .join(". ");
                  voice.speak(speechText);
                }}
                className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full border border-border bg-card-cream px-3.5 text-xs font-semibold text-heading shadow-xs transition-colors hover:border-primary/40 hover:bg-weather-bg"
              >
                {voice.isSpeaking ? (
                  <>
                    <Square className="h-3 w-3" aria-hidden="true" />
                    {dict.voice.stopAudio}
                  </>
                ) : (
                  <>
                    <Volume2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                    {dict.voice.listenAnswer}
                  </>
                )}
              </button>
            ) : null}
          </div>

          {/* Conversational Summary Paragraph */}
          {result.observedTraits.length > 0 ? (
            <p className="text-[15px] leading-relaxed text-foreground">
              {result.observedTraits.join(" ")}
            </p>
          ) : null}

          {result.possibleCauses.length > 0 ? (
            <div className="rounded-xl bg-card-cream/70 p-3.5">
              <p className="text-sm font-bold text-heading">
                {dict.doctor.causesHeading}
              </p>
              <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm leading-relaxed text-foreground/90">
                {result.possibleCauses.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="rounded-xl bg-weather-bg/80 p-3.5">
            <p className="text-sm font-bold text-primary">
              {dict.doctor.stepsHeading}
            </p>
            <ol className="mt-1.5 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-foreground">
              {result.safeNextSteps.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>
          </div>

          <p className="text-xs leading-relaxed text-muted">
            {result.uncertaintyNote}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
            <div className="flex flex-wrap gap-2">
              <Link
                href={`/assistant?q=${encodeURIComponent(
                  `${
                    cropSlug === CUSTOM_CROP_VALUE
                      ? customCropName.trim() || "crop"
                      : DOCTOR_CROP_OPTIONS.find((c) => c.slug === cropSlug)?.name[locale] ?? cropSlug
                  }: ${problemDescription.trim() || result.observedTraits[0] || ""}`.slice(0, 260),
                )}`}
                className={buttonClasses({ variant: "primary", size: "md" })}
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                {extra.askFollowUp}
              </Link>
              <Link
                href={result.guideHref}
                className={buttonClasses({ variant: "secondary", size: "md" })}
              >
                {dict.doctor.openGuide}
              </Link>
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={handleSaveLog}
                disabled={savedLog}
              >
                {savedLog ? dict.doctor.savedLogConfirm : dict.doctor.saveLogButton}
              </Button>
              <Link
                href="/dashboard/health-history"
                className={buttonClasses({ variant: "ghost", size: "md" })}
              >
                {dict.doctor.viewHistory}
              </Link>
            </div>
            <CardDescription className="text-xs">{dict.doctor.saveHint}</CardDescription>
          </div>
        </Card>
      ) : null}

      <p className="flex items-start gap-2 text-xs text-muted sm:text-sm">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        <span>{dict.assistant.safetyNote}</span>
      </p>
    </div>
  );
}

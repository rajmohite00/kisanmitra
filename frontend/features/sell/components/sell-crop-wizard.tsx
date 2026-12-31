"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ImagePlus,
  Mic,
  MicOff,
  Trash2,
  TrendingUp,
} from "lucide-react";
import { Badge } from "@frontend/components/ui/badge";
import { Button, buttonClasses } from "@frontend/components/ui/button";
import { Card, CardDescription, CardTitle } from "@frontend/components/ui/card";
import { Input } from "@frontend/components/ui/input";
import { useI18n } from "@frontend/i18n/provider";
import { useSpeechVoice } from "@frontend/features/voice/use-speech-voice";
import { useVoiceContext } from "@frontend/features/voice/voice-context";
import { mobileNumber } from "@backend/domain/contact";
import { createListingAction, updateListingImageAction } from "@backend/features/marketplace/actions";
import { uploadListingPhoto } from "@frontend/lib/supabase/upload-listing-photo";
import {
  formatInr,
  KG_PER_QUINTAL,
  roundMoney,
  type CropCatalogItem,
  type ListingGrade,
  type QuantityUnit,
} from "@backend/domain/marketplace";
import { validateListingImageFile } from "@backend/validation/listing";

const DRAFT_STORAGE_KEY = "kisanmitra_sell_draft_v1";

interface SellDraft {
  cropSlug: string;
  customCropName: string;
  variety: string;
  grade: ListingGrade;
  quantity: string;
  unit: QuantityUnit;
  pricePerUnit: string;
  harvestDate: string;
  state: string;
  district: string;
  village: string;
  description: string;
}

const INITIAL_DRAFT: SellDraft = {
  cropSlug: "onion",
  customCropName: "",
  variety: "",
  grade: "a",
  quantity: "",
  unit: "quintal",
  pricePerUnit: "",
  harvestDate: "",
  state: "",
  district: "",
  village: "",
  description: "",
};

interface PhotoPreview {
  id: string;
  name: string;
  url: string;
  file: File;
}

export function SellCropWizard({
  crops,
  configured,
  authenticated,
}: {
  crops: CropCatalogItem[];
  configured: boolean;
  authenticated: boolean;
}) {
  const { locale, dict } = useI18n();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [draft, setDraft] = useState<SellDraft>(INITIAL_DRAFT);
  const [draftLoaded, setDraftLoaded] = useState(false);
  const [stepError, setStepError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [publishedId, setPublishedId] = useState<string | null>(null);
  const [photoUploadWarning, setPhotoUploadWarning] = useState<string | null>(null);
  const [photos, setPhotos] = useState<PhotoPreview[]>([]);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [voiceInput, setVoiceInput] = useState("");
  const [aiParsing, setAiParsing] = useState(false);
  const [aiFillStatus, setAiFillStatus] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const voice = useSpeechVoice(locale);
  const { setChatbotMicActive } = useVoiceContext();

  useEffect(() => {
    setChatbotMicActive(voice.isListening);
    return () => setChatbotMicActive(false);
  }, [voice.isListening, setChatbotMicActive]);

  async function applySmartFill(textToParse: string) {
    const clean = textToParse.trim();
    if (!clean) return;
    setAiParsing(true);
    setAiFillStatus(null);
    try {
      const res = await fetch("/api/assistant/parse-listing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: clean, locale }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        source?: "ai" | "regex";
        draft?: Partial<{
          cropSlug: string;
          customCropName: string;
          variety: string;
          grade: ListingGrade;
          quantity: number;
          unit: QuantityUnit;
          pricePerUnit: number;
          state: string;
          district: string;
          description: string;
        }>;
      };
      if (!res.ok || !json.ok || !json.draft) {
        setAiFillStatus("Could not extract fields. Please fill manually.");
        return;
      }

      const d = json.draft;
      const filledFields: string[] = [];
      setDraft((prev) => {
        const next = { ...prev };
        if (d.cropSlug) {
          next.cropSlug = d.cropSlug;
          filledFields.push("crop");
        }
        if (d.customCropName) next.customCropName = d.customCropName;
        if (d.variety) {
          next.variety = d.variety;
          filledFields.push("variety");
        }
        if (d.grade) {
          next.grade = d.grade;
          filledFields.push("grade");
        }
        if (typeof d.quantity === "number" && d.quantity > 0) {
          next.quantity = String(d.quantity);
          filledFields.push(`${d.quantity}`);
        }
        if (d.unit) {
          next.unit = d.unit;
          filledFields.push(d.unit);
        }
        if (typeof d.pricePerUnit === "number" && d.pricePerUnit > 0) {
          next.pricePerUnit = String(d.pricePerUnit);
          filledFields.push(`₹${d.pricePerUnit}`);
        }
        if (d.state) {
          next.state = d.state;
          filledFields.push(d.state);
        }
        if (d.district) {
          next.district = d.district;
          filledFields.push(d.district);
        }
        if (d.description) next.description = d.description;
        return next;
      });

      setAiFillStatus(
        filledFields.length > 0
          ? `Filled (${json.source === "ai" ? "AI" : "smart match"}): ${filledFields.join(", ")}`
          : "No crop details recognized yet — try e.g. \"10 quintal onion 2600 rupees\".",
      );
    } catch {
      setAiFillStatus("Could not parse right now. Please fill manually.");
    } finally {
      setAiParsing(false);
    }
  }

  // Restore non-sensitive local draft
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<SellDraft>;
        setDraft((prev) => ({ ...prev, ...Object.fromEntries(
          Object.entries(parsed).filter(([key]) => Object.hasOwn(INITIAL_DRAFT, key)),
        ) }));
      }
    } catch {
      // ignore corrupted draft
    } finally {
      setDraftLoaded(true);
    }
  }, []);

  // Persist non-sensitive local draft
  useEffect(() => {
    if (!draftLoaded || publishedId) return;
    try {
      window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // ignore storage quota errors
    }
  }, [draft, draftLoaded, publishedId]);

  // Revoke object URLs on unmount
  useEffect(() => {
    return () => {
      for (const photo of photos) {
        URL.revokeObjectURL(photo.url);
      }
    };
  }, [photos]);

  function updateField<K extends keyof SellDraft>(key: K, value: SellDraft[K]) {
    setDraft((prev) => ({ ...prev, [key]: value }));
    setStepError(null);
  }

  function handleResetDraft() {
    setPhone("");
    setConsent(false);
    setDraft(INITIAL_DRAFT);
    setStep(1);
    setStepError(null);
    setSubmitError(null);
    try {
      window.localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // ignore
    }
  }

  function handlePhotoSelect(event: React.ChangeEvent<HTMLInputElement>) {
    setPhotoError(null);
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) return;

    const next: PhotoPreview[] = [];
    for (const file of files.slice(0, Math.max(0, 4 - photos.length))) {
      const check = validateListingImageFile(file);
      if (!check.ok) {
        setPhotoError(check.message);
        continue;
      }
      next.push({
        id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        url: URL.createObjectURL(file),
        file,
      });
    }
    if (next.length > 0) {
      setPhotos((prev) => [...prev, ...next]);
    }
    event.target.value = "";
  }

  function handleRemovePhoto(id: string) {
    setPhotos((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) URL.revokeObjectURL(target.url);
      return prev.filter((p) => p.id !== id);
    });
  }

  function validateStep(current: 1 | 2 | 3): boolean {
    if (current === 1) {
      if (draft.cropSlug === "other" && draft.customCropName.trim().length < 2) {
        setStepError(dict.contact.cropError);
        return false;
      }
      const qty = Number(draft.quantity);
      if (!Number.isFinite(qty) || qty <= 0) {
        setStepError(dict.contact.qtyError);
        return false;
      }
      return true;
    }

    if (current === 2) {
      const price = Number(draft.pricePerUnit);
      if (!Number.isFinite(price) || price <= 0) {
        setStepError(dict.contact.priceError);
        return false;
      }
      return true;
    }

    if (!mobileNumber(phone) || !consent) {
      setStepError(!mobileNumber(phone) ? dict.contact.invalid : dict.contact.required);
      return false;
    }
    if (draft.state.trim().length < 2 || draft.district.trim().length < 2) {
      setStepError(dict.contact.placeError);
      return false;
    }
    return true;
  }

  function handleNext() {
    if (!validateStep(step)) return;
    setStep((prev) => (prev === 1 ? 2 : 3));
  }

  function handlePublish() {
    if (isPending) return;
    if (!validateStep(3)) return;
    setSubmitError(null);

    const formData = new FormData();
    formData.set("cropSlug", draft.cropSlug);
    formData.set("customCropName", draft.customCropName);
    formData.set("variety", draft.variety);
    formData.set("grade", draft.grade);
    formData.set("quantity", draft.quantity);
    formData.set("unit", draft.unit);
    formData.set("pricePerUnit", draft.pricePerUnit);
    formData.set("harvestDate", draft.harvestDate);
    formData.set("state", draft.state);
    formData.set("district", draft.district);
    formData.set("village", draft.village);
    formData.set("description", draft.description);
    formData.set("phone", phone);
    formData.set("contactConsent", String(consent));

    startTransition(async () => {
      const result = await createListingAction(formData).catch(() => null);
      if (!result?.ok) {
        setSubmitError(result?.code === "UNAUTHENTICATED" ? dict.auth.loginTitle : dict.contact.failed);
        return;
      }

      if (photos.length > 0) {
        const uploaded = await uploadListingPhoto(result.data.id, photos[0]!.file).catch(
          () => ({ ok: false as const, message: "Could not upload photo." }),
        );
        if (uploaded.ok) {
          const linked = await updateListingImageAction(
            result.data.id,
            uploaded.publicUrl,
          ).catch(() => null);
          if (!linked?.ok) {
            setPhotoUploadWarning(
              "Listing published, but we could not attach the photo. You can add it from My listings.",
            );
          }
        } else {
          setPhotoUploadWarning(
            `Listing published, but photo upload failed (${uploaded.message}). You can retry from My listings.`,
          );
        }
      }

      setPhone("");
      setConsent(false);
      setPublishedId(result.data.id);
      try {
        window.localStorage.removeItem(DRAFT_STORAGE_KEY);
      } catch {
        // ignore
      }
    });
  }

  const unitLabel =
    draft.unit === "quintal" ? dict.market.unitQuintal : dict.market.unitKg;
  const altUnitLabel =
    draft.unit === "quintal" ? dict.market.unitKg : dict.market.unitQuintal;
  const qtyNum = Number(draft.quantity);
  const priceNum = Number(draft.pricePerUnit);
  const hasValidNumbers =
    Number.isFinite(qtyNum) && qtyNum > 0 && Number.isFinite(priceNum) && priceNum > 0;
  const totalValue = hasValidNumbers ? roundMoney(qtyNum * priceNum) : 0;
  const altRate =
    Number.isFinite(priceNum) && priceNum > 0
      ? draft.unit === "quintal"
        ? roundMoney(priceNum / KG_PER_QUINTAL)
        : roundMoney(priceNum * KG_PER_QUINTAL)
      : 0;

  const selectedCropLabel =
    draft.cropSlug === "other"
      ? draft.customCropName || dict.sell.customCropOption
      : crops.find((c) => c.slug === draft.cropSlug)?.names[locale] ?? draft.cropSlug;

  if (publishedId) {
    return (
      <Card className="mx-auto max-w-xl space-y-5 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {dict.sell.successTitle}
          </h1>
          <p className="mt-2 text-base text-muted">{dict.sell.successBody}</p>
          {photoUploadWarning ? (
            <p
              role="status"
              className="mt-3 rounded-xl border border-accent/50 bg-accent/15 px-3 py-2 text-xs text-foreground"
            >
              {photoUploadWarning}
            </p>
          ) : null}
        </div>
        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href={`/market/${publishedId}`}
            className={buttonClasses({ variant: "primary", size: "lg" })}
          >
            {dict.sell.viewListing}
          </Link>
          <Link
            href="/dashboard/listings"
            className={buttonClasses({ variant: "secondary", size: "lg" })}
          >
            {dict.sell.manageListings}
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant="primary">
            {dict.sell.stepOf} {step} / 3
          </Badge>
          <button
            type="button"
            onClick={handleResetDraft}
            className="text-sm font-medium text-muted underline-offset-4 hover:text-foreground hover:underline"
          >
            {dict.sell.resetDraft}
          </button>
        </div>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground">
          {dict.sell.title}
        </h1>
        <p className="mt-1.5 text-base text-muted">{dict.sell.subtitle}</p>
      </div>

      {!configured ? (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-accent/50 bg-accent/15 p-4 text-sm text-foreground"
        >
          <AlertTriangle
            className="mt-0.5 h-5 w-5 shrink-0 text-foreground"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold">{dict.sell.notConfiguredTitle}</p>
            <p className="mt-0.5 text-foreground/85">{dict.sell.notConfiguredBody}</p>
          </div>
        </div>
      ) : !authenticated ? (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-info/30 bg-info/10 p-4 text-sm text-foreground"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-info" aria-hidden="true" />
          <div>
            <p className="font-semibold">{dict.sell.signInRequiredTitle}</p>
            <p className="mt-0.5 text-muted">{dict.sell.signInRequiredBody}</p>
            <Link
              href="/login?from=sell"
              className="mt-2 inline-block font-semibold text-primary underline underline-offset-4"
            >
              {dict.auth.goToSignIn}
            </Link>
          </div>
        </div>
      ) : null}

      <div className="grid grid-cols-3 gap-2" aria-hidden="true">
        {[1, 2, 3].map((idx) => (
          <div
            key={idx}
            className={`h-2 rounded-full transition-colors ${
              idx <= step ? "bg-primary" : "bg-border"
            }`}
          />
        ))}
      </div>

      <Card className="space-y-5">
        <CardTitle className="text-xl">
          {step === 1
            ? dict.sell.step1Title
            : step === 2
              ? dict.sell.step2Title
              : dict.sell.step3Title}
        </CardTitle>

        {stepError ? (
          <div
            role="alert"
            className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm font-medium text-danger"
          >
            {stepError}
          </div>
        ) : null}

        {submitError ? (
          <div
            role="alert"
            className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm font-medium text-danger"
          >
            {submitError}
          </div>
        ) : null}

        {step === 1 ? (
          <div className="space-y-4">
            <div className="space-y-2.5 rounded-2xl border border-primary/25 bg-primary/5 p-4">
              <p className="text-sm font-semibold text-foreground">
                {locale === "mr"
                  ? "बोलून किंवा लिहून भरा (मराठी / हिंदी / English)"
                  : locale === "hi"
                    ? "बोलकर या लिखकर ऑटो-भरें (हिंदी / मराठी / English)"
                    : "Smart Fill (Voice or Text — Marathi / Hindi / English)"}
              </p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={voiceInput}
                  onChange={(e) => setVoiceInput(e.target.value)}
                  placeholder={
                    locale === "mr"
                      ? 'उदा. "मला 10 किलो कांदा विकायचा आहे"'
                      : locale === "hi"
                        ? 'जैसे "मुझे 10 किलो कांदा बेचना है"'
                        : 'e.g. "sell 10 kg onion at 25 rupees"'
                  }
                  className="min-h-[44px] flex-1 rounded-xl border border-border bg-surface px-3.5 text-sm text-foreground placeholder:text-muted/80"
                />
                <div className="flex gap-2">
                  {voice.sttSupported ? (
                    <Button
                      type="button"
                      variant={voice.isListening ? "danger" : "secondary"}
                      size="md"
                      onClick={() => {
                        if (voice.isListening) {
                          voice.stopListening();
                          return;
                        }
                        setAiFillStatus(null);
                        voice.startListening(
                          (liveText) => setVoiceInput(liveText),
                          {
                            onFinal: (finalText) => {
                              setVoiceInput(finalText);
                              void applySmartFill(finalText);
                            },
                          },
                        );
                      }}
                    >
                      {voice.isListening ? (
                        <>
                          <MicOff className="h-4 w-4" aria-hidden="true" />
                          {dict.voice.micStop}
                        </>
                      ) : (
                        <>
                          <Mic className="h-4 w-4" aria-hidden="true" />
                          {dict.voice.micStart}
                        </>
                      )}
                    </Button>
                  ) : null}
                  <Button
                    type="button"
                    variant="primary"
                    size="md"
                    disabled={aiParsing || !voiceInput.trim()}
                    onClick={() => void applySmartFill(voiceInput)}
                  >
                    {aiParsing
                      ? locale === "mr"
                        ? "भरत आहे…"
                        : locale === "hi"
                          ? "भर रहे हैं…"
                          : "Filling…"
                      : locale === "mr"
                        ? "ऑटो भरा"
                        : locale === "hi"
                          ? "ऑटो भरें"
                          : "Smart Fill"}
                  </Button>
                </div>
              </div>
              {voice.isListening ? (
                <p role="status" className="text-xs font-semibold text-primary">
                  {dict.voice.listening}
                </p>
              ) : null}
              {voice.voiceError ? (
                <p role="alert" className="text-xs text-danger">
                  {voice.voiceError}
                </p>
              ) : null}
              {aiFillStatus ? (
                <p role="status" className="text-xs font-semibold text-primary">
                  {aiFillStatus}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="sell-crop"
                className="text-sm font-medium text-foreground sm:text-base"
              >
                {dict.sell.cropLabel}
              </label>
              <select
                id="sell-crop"
                value={draft.cropSlug}
                onChange={(e) => updateField("cropSlug", e.target.value)}
                className="min-h-[46px] w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-base text-foreground"
              >
                {crops.map((item) => (
                  <option key={item.slug} value={item.slug}>
                    {item.names[locale]}
                  </option>
                ))}
                <option value="other">{dict.sell.customCropOption}</option>
              </select>
            </div>

            {draft.cropSlug === "other" ? (
              <Input
                id="sell-custom-crop"
                label={dict.sell.customCropLabel}
                value={draft.customCropName}
                onChange={(e) => updateField("customCropName", e.target.value)}
                required
              />
            ) : null}

            <Input
              id="sell-variety"
              label={dict.sell.varietyLabel}
              value={draft.variety}
              onChange={(e) => updateField("variety", e.target.value)}
            />

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <Input
                  id="sell-quantity"
                  type="number"
                  step="0.01"
                  min="0.01"
                  label={dict.sell.quantityLabel}
                  value={draft.quantity}
                  onChange={(e) => updateField("quantity", e.target.value)}
                  required
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="sell-unit"
                  className="text-sm font-medium text-foreground sm:text-base"
                >
                  {dict.sell.unitLabel}
                </label>
                <select
                  id="sell-unit"
                  value={draft.unit}
                  onChange={(e) =>
                    updateField("unit", e.target.value as QuantityUnit)
                  }
                  className="min-h-[46px] w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-base text-foreground"
                >
                  <option value="quintal">{dict.market.unitQuintal}</option>
                  <option value="kg">{dict.market.unitKg}</option>
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="sell-grade"
                  className="text-sm font-medium text-foreground sm:text-base"
                >
                  {dict.sell.gradeLabel}
                </label>
                <select
                  id="sell-grade"
                  value={draft.grade}
                  onChange={(e) =>
                    updateField("grade", e.target.value as ListingGrade)
                  }
                  className="min-h-[46px] w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-base text-foreground"
                >
                  <option value="a">{dict.market.gradeA}</option>
                  <option value="b">{dict.market.gradeB}</option>
                  <option value="standard">{dict.market.gradeStandard}</option>
                </select>
              </div>

              <Input
                id="sell-harvest-date"
                type="date"
                label={dict.sell.harvestDateLabel}
                value={draft.harvestDate}
                onChange={(e) => updateField("harvestDate", e.target.value)}
              />
            </div>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="space-y-4">
            <Input
              id="sell-price"
              type="number"
              step="0.01"
              min="0.01"
              label={`${dict.sell.priceLabel} ${unitLabel} (INR)`}
              value={draft.pricePerUnit}
              onChange={(e) => updateField("pricePerUnit", e.target.value)}
              required
            />

            {hasValidNumbers ? (
              <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4">
                <p className="text-sm text-muted">{dict.sell.totalPreview}</p>
                <p className="mt-1 text-2xl font-bold text-primary">
                  {formatInr(totalValue, locale)}
                </p>
                <p className="mt-1 text-sm text-foreground">
                  {dict.sell.equivalentRate}: {formatInr(altRate, locale)}/{altUnitLabel}
                </p>
              </div>
            ) : null}

            <div className="flex items-start gap-3 rounded-2xl border border-info/25 bg-info/5 p-4">
              <TrendingUp className="mt-0.5 h-5 w-5 shrink-0 text-info" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-foreground">
                  {dict.sell.mandiHintTitle}
                </p>
                <Link className="mt-1 block text-sm font-medium text-primary underline" href={`/rates?crop=${encodeURIComponent(draft.cropSlug)}`} target="_blank" rel="noreferrer">{dict.rates.title}</Link>
              </div>
            </div>
          </div>
        ) : null}

        {step === 3 ? (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                id="sell-state"
                label={dict.sell.stateLabel}
                value={draft.state}
                onChange={(e) => updateField("state", e.target.value)}
                required
              />
              <Input
                id="sell-district"
                label={dict.sell.districtLabel}
                value={draft.district}
                onChange={(e) => updateField("district", e.target.value)}
                required
              />
            </div>

            <Input
              id="sell-village"
              label={dict.sell.villageLabel}
              value={draft.village}
              onChange={(e) => updateField("village", e.target.value)}
            />

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="sell-description"
                className="text-sm font-medium text-foreground sm:text-base"
              >
                {dict.sell.descriptionLabel}
              </label>
              <textarea
                id="sell-description"
                rows={3}
                maxLength={1000}
                value={draft.description}
                onChange={(e) => updateField("description", e.target.value)}
                className="w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-base text-foreground"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="sell-photos"
                className="block text-sm font-medium text-foreground sm:text-base"
              >
                {dict.sell.photosLabel}
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <label
                  htmlFor="sell-photos"
                  className={buttonClasses({ variant: "secondary", size: "md" })}
                >
                  <ImagePlus className="h-4 w-4" aria-hidden="true" />
                  JPG / PNG / WebP
                </label>
                <input
                  id="sell-photos"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={handlePhotoSelect}
                  className="sr-only"
                />
              </div>
              <p className="text-xs text-muted">{dict.sell.photosNote}</p>
              {photoError ? (
                <p role="alert" className="text-sm font-medium text-danger">
                  {photoError}
                </p>
              ) : null}
              {photos.length > 0 ? (
                <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {photos.map((photo) => (
                    <div
                      key={photo.id}
                      className="overflow-hidden rounded-xl border border-border bg-background"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photo.url}
                        alt={photo.name}
                        className="h-20 w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemovePhoto(photo.id)}
                        className="flex w-full items-center justify-center gap-1 py-1.5 text-xs font-medium text-danger hover:bg-danger/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        {dict.sell.removePhoto}
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>

            <Input id="listing-phone" label={dict.contact.phone} type="tel" autoComplete="tel" maxLength={24}
              required value={phone} onChange={e => { setPhone(e.target.value); setStepError(null); }} />
            <label className="flex min-h-[44px] cursor-pointer items-start gap-3 rounded-xl border border-border p-3">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => { setConsent(e.target.checked); setStepError(null); }}
                className="mt-1 h-5 w-5 accent-primary"
              />
              <span className="text-sm text-foreground">{dict.sell.consentLabel}</span>
            </label>

            <div className="rounded-2xl border border-border bg-background p-4">
              <CardTitle className="text-base">{dict.sell.reviewHeading}</CardTitle>
              <CardDescription className="mt-2 text-sm text-foreground">
                <strong>{selectedCropLabel}</strong>
                {draft.variety ? ` (${draft.variety})` : ""} — {draft.quantity || "0"}{" "}
                {unitLabel} @{" "}
                {priceNum > 0 ? formatInr(priceNum, locale) : "—"}/{unitLabel}
              </CardDescription>
              {hasValidNumbers ? (
                <p className="mt-1 text-sm font-semibold text-primary">
                  {dict.sell.totalPreview}: {formatInr(totalValue, locale)}
                </p>
              ) : null}
            </div>
          </div>
        ) : null}

        <div className="flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
          {step > 1 ? (
            <Button
              type="button"
              variant="secondary"
              size="lg"
              onClick={() => setStep((prev) => (prev === 3 ? 2 : 1))}
              disabled={isPending}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              {dict.sell.prevStep}
            </Button>
          ) : (
            <span className="text-xs text-muted">{dict.sell.draftSaved}</span>
          )}

          {step < 3 ? (
            <Button type="button" size="lg" onClick={handleNext}>
              {dict.sell.nextStep}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          ) : (
            <Button
              type="button"
              size="lg"
              onClick={handlePublish}
              disabled={!configured || !authenticated || isPending}
            >
              {isPending ? dict.sell.publishing : dict.sell.publishButton}
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}

"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Calendar,
  ClipboardList,
  Columns2,
  ImagePlus,
  Trash2,
} from "lucide-react";
import { Badge } from "@frontend/components/ui/badge";
import { Button, buttonClasses } from "@frontend/components/ui/button";
import { Card, CardTitle } from "@frontend/components/ui/card";
import { EmptyState } from "@frontend/components/ui/states";
import { useI18n } from "@frontend/i18n/provider";
import { getCropGuideBySlug } from "@backend/data/guides-catalog";
import { getSymptomLabel } from "@backend/features/doctor/symptoms";
import {
  createHealthLogAction,
  deleteHealthLogAction,
  type CloudHealthLog,
} from "@backend/features/doctor/actions";
import { uploadHealthPhoto } from "@frontend/lib/supabase/upload-health-photo";
import {
  HEALTH_HISTORY_STORAGE_KEY,
  sortHealthLogsNewestFirst,
  type CropHealthLogEntry,
} from "@backend/domain/health-history";

const COPY = {
  en: {
    addTitle: "Save a new crop health photo",
    cropLabel: "Crop name",
    cropPlaceholder: "e.g. Tomato, Onion, Potato",
    notesLabel: "Notes / treatment tried",
    notesPlaceholder: "e.g. Sprayed neem oil on lower leaves after spotting yellowing.",
    photoLabel: "Crop photo (optional, compressed to WebP)",
    saveBtn: "Save to timeline",
    saving: "Saving…",
    signInNote: "Sign in to sync crop health photos across devices and compare weeks side-by-side.",
    compareBtn: "Compare",
    selectedForCompare: "Selected",
    compareTitle: "Side-by-side comparison",
    clearCompare: "Clear comparison",
    cloudBadge: "Cloud synced",
    savedMsg: "Saved to your crop health timeline.",
    deletedMsg: "Entry deleted.",
  },
  hi: {
    addTitle: "फसल स्वास्थ्य का नया फोटो सेव करें",
    cropLabel: "फसल का नाम",
    cropPlaceholder: "जैसे टमाटर, प्याज़, आलू",
    notesLabel: "नोट्स / किया गया उपाय",
    notesPlaceholder: "जैसे पीले पत्तों पर नीम तेल का छिड़काव किया।",
    photoLabel: "फसल का फोटो (वैकल्पिक, WebP में संकुचित)",
    saveBtn: "टाइमलाइन में सेव करें",
    saving: "सेव हो रहा है…",
    signInNote: "सभी डिवाइस पर फोटो सिंक करने और तुलना करने के लिए लॉगिन करें।",
    compareBtn: "तुलना करें",
    selectedForCompare: "चुना गया",
    compareTitle: "आमने-सामने तुलना",
    clearCompare: "तुलना बंद करें",
    cloudBadge: "क्लाउड सेव",
    savedMsg: "फसल स्वास्थ्य टाइमलाइन में सेव हो गया।",
    deletedMsg: "प्रविष्टि हटा दी गई।",
  },
  mr: {
    addTitle: "पीक आरोग्याचा नवीन फोटो जतन करा",
    cropLabel: "पिकाचे नाव",
    cropPlaceholder: "उदा. टोमॅटो, कांदा, बटाटा",
    notesLabel: "नोंदी / केलेला उपाय",
    notesPlaceholder: "उदा. पिवळ्या पानांवर कडुनिंबाच्या तेलाची फवारणी केली.",
    photoLabel: "पिकाचा फोटो (ऐच्छिक, WebP मध्ये लहान होईल)",
    saveBtn: "टाइमलाइनमध्ये जतन करा",
    saving: "जतन होत आहे…",
    signInNote: "फोटो सर्व डिव्हाइसवर जतन करून तुलना करण्यासाठी लॉगिन करा.",
    compareBtn: "तुलना करा",
    selectedForCompare: "निवडले",
    compareTitle: "शेजारी-शेजारी तुलना",
    clearCompare: "तुलना बंद करा",
    cloudBadge: "क्लाउड जतन",
    savedMsg: "पीक आरोग्य टाइमलाइनमध्ये जतन झाले.",
    deletedMsg: "नोंद काढून टाकली.",
  },
} as const;

export function HealthHistoryPanel({
  authenticated = false,
  initialCloudLogs = [],
}: {
  authenticated?: boolean;
  initialCloudLogs?: CloudHealthLog[];
}) {
  const router = useRouter();
  const { locale, dict } = useI18n();
  const c = COPY[locale];

  const [cloudLogs, setCloudLogs] = useState<CloudHealthLog[]>(initialCloudLogs);
  const [entries, setEntries] = useState<CropHealthLogEntry[]>([]);
  const [cropSlug, setCropSlug] = useState("tomato");
  const [notes, setNotes] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setCloudLogs(initialCloudLogs);
  }, [initialCloudLogs]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(HEALTH_HISTORY_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CropHealthLogEntry[];
        if (Array.isArray(parsed)) {
          setEntries(sortHealthLogsNewestFirst(parsed));
        }
      }
    } catch {
      // ignore invalid storage payload
    }
  }, []);

  function handleDeleteLocal(id: string) {
    const next = entries.filter((e) => e.id !== id);
    setEntries(next);
    try {
      window.localStorage.setItem(HEALTH_HISTORY_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }

  function handleDeleteCloud(id: string) {
    setErrorMsg(null);
    setStatusMsg(null);
    startTransition(async () => {
      const res = await deleteHealthLogAction(id);
      if (!res.ok) {
        setErrorMsg(res.message);
        return;
      }
      setCloudLogs((prev) => prev.filter((item) => item.id !== id));
      setCompareIds((prev) => prev.filter((cid) => cid !== id));
      setStatusMsg(c.deletedMsg);
      router.refresh();
    });
  }

  function handleToggleCompare(id: string) {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 2) return [prev[1]!, id];
      return [...prev, id];
    });
  }

  function handleSaveCloud(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);
    startTransition(async () => {
      let imageUrl: string | null = null;
      if (selectedFile) {
        const uploaded = await uploadHealthPhoto(selectedFile).catch(() => ({
          ok: false as const,
          message: "Photo upload failed.",
        }));
        if (!uploaded.ok) {
          setErrorMsg(uploaded.message);
          return;
        }
        imageUrl = uploaded.publicUrl;
      }

      const created = await createHealthLogAction({
        cropSlug,
        notes,
        imageUrl,
      });
      if (!created.ok) {
        setErrorMsg(created.message);
        return;
      }
      setCloudLogs((prev) => [created.data, ...prev]);
      setNotes("");
      setSelectedFile(null);
      setStatusMsg(c.savedMsg);
      router.refresh();
    });
  }

  const comparedItems = compareIds
    .map((id) => cloudLogs.find((item) => item.id === id))
    .filter((item): item is CloudHealthLog => Boolean(item));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2.5 text-3xl font-bold tracking-tight text-foreground">
            <ClipboardList className="h-8 w-8 text-primary" aria-hidden="true" />
            {dict.healthHistory.title}
          </h1>
          <p className="mt-1.5 text-base text-muted">
            {dict.healthHistory.subtitle}
          </p>
        </div>
        <Link
          href="/assistant/doctor"
          className={buttonClasses({ variant: "primary", size: "md" })}
        >
          {dict.healthHistory.openDoctor}
        </Link>
      </div>

      {authenticated ? (
        <Card className="space-y-4 border-primary/20 bg-surface">
          <CardTitle>{c.addTitle}</CardTitle>
          <form onSubmit={handleSaveCloud} className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5 text-sm font-medium">
                {c.cropLabel}
                <input
                  type="text"
                  required
                  value={cropSlug}
                  onChange={(e) => setCropSlug(e.target.value)}
                  placeholder={c.cropPlaceholder}
                  className="min-h-[44px] rounded-xl border border-border bg-background px-3.5 text-sm text-foreground"
                />
              </label>
              <label className="flex flex-col gap-1.5 text-sm font-medium">
                {c.photoLabel}
                <span className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-border bg-background px-3.5 text-sm text-foreground">
                  <ImagePlus className="h-4 w-4 text-primary" aria-hidden="true" />
                  <span className="truncate">
                    {selectedFile ? selectedFile.name : "JPG / PNG / WebP"}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
                  />
                </span>
              </label>
            </div>
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              {c.notesLabel}
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={c.notesPlaceholder}
                className="rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-foreground"
              />
            </label>
            <Button type="submit" disabled={isPending} size="md">
              {isPending ? c.saving : c.saveBtn}
            </Button>
          </form>
        </Card>
      ) : (
        <p className="rounded-xl border border-info/25 bg-info/5 px-4 py-2.5 text-sm text-muted">
          {c.signInNote}{" "}
          <Link href="/login" className="font-semibold text-primary underline">
            {dict.auth.goToSignIn}
          </Link>
        </p>
      )}

      {errorMsg ? (
        <p
          role="alert"
          className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-2.5 text-sm font-medium text-danger"
        >
          {errorMsg}
        </p>
      ) : null}

      {statusMsg ? (
        <p
          role="status"
          className="rounded-xl border border-primary/30 bg-weather-bg px-4 py-2.5 text-sm font-medium text-primary"
        >
          {statusMsg}
        </p>
      ) : null}

      {comparedItems.length === 2 ? (
        <Card className="space-y-4 border-primary/30 bg-weather-bg/50">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2">
              <Columns2 className="h-5 w-5 text-primary" aria-hidden="true" />
              {c.compareTitle}
            </CardTitle>
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={() => setCompareIds([])}
            >
              {c.clearCompare}
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {comparedItems.map((item) => (
              <div
                key={item.id}
                className="space-y-2 rounded-xl border border-border bg-surface p-3"
              >
                {item.imageUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={item.imageUrl}
                    alt={item.cropSlug}
                    className="h-48 w-full rounded-lg object-cover"
                  />
                ) : null}
                <p className="text-sm font-bold text-foreground">
                  {getCropGuideBySlug(item.cropSlug)?.name[locale] ?? item.cropSlug}
                </p>
                <p className="text-xs text-muted">{item.createdAt.slice(0, 10)}</p>
                {item.notes ? (
                  <p className="text-sm text-foreground/90">{item.notes}</p>
                ) : null}
              </div>
            ))}
          </div>
        </Card>
      ) : null}

      {cloudLogs.length === 0 && entries.length === 0 ? (
        <EmptyState
          title={dict.healthHistory.emptyTitle}
          description={dict.healthHistory.emptyBody}
          action={
            <Link
              href="/assistant/doctor"
              className={buttonClasses({ variant: "primary" })}
            >
              {dict.healthHistory.openDoctor}
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {cloudLogs.map((log) => {
            const guide = getCropGuideBySlug(log.cropSlug);
            const cropName = guide ? guide.name[locale] : log.cropSlug;
            const isSelected = compareIds.includes(log.id);
            return (
              <Card key={log.id} className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-bold text-foreground">{cropName}</h2>
                    <Badge variant="primary">{c.cloudBadge}</Badge>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs text-muted">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    {log.createdAt.slice(0, 10)}
                  </span>
                </div>
                {log.imageUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={log.imageUrl}
                    alt={cropName}
                    loading="lazy"
                    className="h-52 w-full rounded-xl object-cover sm:max-w-md"
                  />
                ) : null}
                {log.notes ? (
                  <p className="text-sm text-foreground/90">{log.notes}</p>
                ) : null}
                <div className="flex flex-wrap gap-2 border-t border-border pt-3">
                  <Button
                    type="button"
                    variant={isSelected ? "primary" : "secondary"}
                    size="md"
                    onClick={() => handleToggleCompare(log.id)}
                  >
                    <Columns2 className="h-4 w-4" aria-hidden="true" />
                    {isSelected ? c.selectedForCompare : c.compareBtn}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="md"
                    disabled={isPending}
                    onClick={() => handleDeleteCloud(log.id)}
                    className="text-danger hover:bg-danger/10"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    {dict.healthHistory.deleteButton}
                  </Button>
                </div>
              </Card>
            );
          })}

          {entries.map((entry) => {
            const guide = getCropGuideBySlug(entry.cropSlug);
            const cropName = guide ? guide.name[locale] : entry.cropSlug;

            return (
              <Card key={entry.id} className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-bold text-foreground">{cropName}</h2>
                    <Badge variant="neutral">{entry.sourceMode}</Badge>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs text-muted">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    {entry.createdAt.slice(0, 10)}
                  </span>
                </div>

                {entry.symptoms.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {entry.symptoms.map((sym) => (
                      <Badge key={sym} variant="accent">
                        {getSymptomLabel(sym, locale)}
                      </Badge>
                    ))}
                  </div>
                ) : null}

                {entry.notes ? (
                  <p className="text-sm text-foreground/90">{entry.notes}</p>
                ) : null}

                <div className="border-t border-border pt-3">
                  <Button
                    variant="ghost"
                    size="md"
                    onClick={() => handleDeleteLocal(entry.id)}
                    className="text-danger hover:bg-danger/10"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    {dict.healthHistory.deleteButton}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

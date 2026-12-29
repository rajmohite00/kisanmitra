"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Calendar, ClipboardList, Trash2 } from "lucide-react";
import { Badge } from "@frontend/components/ui/badge";
import { Button, buttonClasses } from "@frontend/components/ui/button";
import { Card } from "@frontend/components/ui/card";
import { EmptyState } from "@frontend/components/ui/states";
import { useI18n } from "@frontend/i18n/provider";
import { getCropGuideBySlug } from "@backend/data/guides-catalog";
import { getSymptomLabel } from "@backend/features/doctor/symptoms";
import {
  HEALTH_HISTORY_STORAGE_KEY,
  sortHealthLogsNewestFirst,
  type CropHealthLogEntry,
} from "@backend/domain/health-history";

export function HealthHistoryPanel() {
  const { locale, dict } = useI18n();
  const [entries, setEntries] = useState<CropHealthLogEntry[]>([]);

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

  function handleDelete(id: string) {
    const next = entries.filter((e) => e.id !== id);
    setEntries(next);
    try {
      window.localStorage.setItem(HEALTH_HISTORY_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }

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

      <p className="rounded-xl border border-info/25 bg-info/5 px-4 py-2.5 text-sm text-muted">
        {dict.healthHistory.localNote}
      </p>

      {entries.length === 0 ? (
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
                    onClick={() => handleDelete(entry.id)}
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

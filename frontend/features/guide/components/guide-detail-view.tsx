"use client";

import {
  usePlan,
  useCrop,
  storageError,
} from "@frontend/features/farm/use-farm";
import { CropVisual } from "@frontend/features/marketplace/components/crop-visual";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Info } from "lucide-react";
import { Badge } from "@frontend/components/ui/badge";
import { buttonClasses } from "@frontend/components/ui/button";
import { Card, CardDescription, CardTitle } from "@frontend/components/ui/card";
import { useI18n } from "@frontend/i18n/provider";
import type { CropGuide } from "@backend/data/guides-catalog";

export function GuideDetailView({ guide }: { guide: CropGuide }) {
  const { locale, dict } = useI18n();
  const { done: checked, toggle, failed } = usePlan(guide.slug);
  const saved = useCrop();
  const added = saved.crop === guide.slug;
  const label = {
    en: added ? "✓ On my home page" : "+ Add to home",
    hi: added ? "✓ होम पर है" : "+ होम पर जोड़ें",
    mr: added ? "✓ मुख्यपृष्ठावर आहे" : "+ मुख्यपृष्ठावर जोडा",
  }[locale];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        href="/guide"
        className={buttonClasses({ variant: "ghost", className: "-ml-2" })}
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {dict.guide.backToGuides}
      </Link>

      <div className="overflow-hidden rounded-3xl border border-border bg-white sm:flex">
        <CropVisual
          cropSlug={guide.slug}
          category="other"
          className="min-h-36 sm:w-1/3 sm:shrink-0"
        />
        <div className="p-5">
          <Badge variant="primary">{guide.season[locale]}</Badge>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {guide.name[locale]}
          </h1>
          <p className="mt-2 text-base text-muted">{guide.overview[locale]}</p>
          <div className="plan-links">
            <button
              aria-pressed={added}
              onClick={() => saved.choose(added ? "" : guide.slug)}
            >
              {label}
            </button>
            <Link href={"/rates?crop=" + guide.slug}>{dict.nav.rates}</Link>
            <Link href={"/assistant/doctor?crop=" + guide.slug}>
              {dict.doctor.openButton}
            </Link>
          </div>
        </div>
      </div>
      {(failed || saved.failed) && <p role="alert">{storageError[locale]}</p>}
      <div className="space-y-4">
        {guide.stages.map((stage, idx) => (
          <Card key={stage.id} className="space-y-3">
            <CardTitle>
              {idx + 1}. {stage.title[locale]}
            </CardTitle>
            <CardDescription className="text-foreground/90">
              {stage.summary[locale]}
            </CardDescription>
            <div className="border-t border-border pt-3">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
                {dict.guide.checklistHeading}
              </p>
              <ul className="space-y-2">
                {stage.checklist[locale].map((item, itemIdx) => {
                  const key = `${stage.id}-${itemIdx}`;
                  return (
                    <li key={key}>
                      <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border border-border px-3 py-2 text-sm text-foreground hover:bg-background">
                        <input
                          type="checkbox"
                          checked={Boolean(checked[key])}
                          onChange={() => toggle(key)}
                          className="h-5 w-5 accent-primary"
                        />
                        <span
                          className={
                            checked[key] ? "line-through text-muted" : ""
                          }
                        >
                          {item}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </div>
          </Card>
        ))}
      </div>

      <Card className="border-info/25 bg-info/5">
        <div className="flex items-start gap-3">
          <Info
            className="mt-0.5 h-5 w-5 shrink-0 text-info"
            aria-hidden="true"
          />
          <div className="space-y-1 text-sm">
            <p className="text-foreground">{dict.guide.kvkNotice}</p>
            <p className="text-muted">
              {dict.guide.sourceLabel}:{" "}
              <a
                href={guide.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-primary underline-offset-4 hover:underline"
              >
                {guide.sourceName}
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>{" "}
              • {dict.guide.lastReviewed}: {guide.lastReviewed}
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}

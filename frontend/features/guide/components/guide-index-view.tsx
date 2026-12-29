"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, Landmark, PlayCircle } from "lucide-react";
import { Badge } from "@frontend/components/ui/badge";
import { buttonClasses } from "@frontend/components/ui/button";
import { CardDescription, CardTitle } from "@frontend/components/ui/card";
import { useI18n } from "@frontend/i18n/provider";
import type { CropGuide } from "@backend/data/guides-catalog";

export function GuideIndexView({ guides }: { guides: CropGuide[] }) {
  const { locale, dict } = useI18n();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {dict.guide.title}
          </h1>
          <p className="mt-1.5 text-base text-muted">{dict.guide.subtitle}</p>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          <Link
            href="/videos"
            className={buttonClasses({ variant: "primary", size: "md", className: "w-full sm:w-auto" })}
          >
            <PlayCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{dict.videos.openFromGuide}</span>
          </Link>
          <Link
            href="/schemes"
            className={buttonClasses({ variant: "secondary", size: "md", className: "w-full sm:w-auto" })}
          >
            <Landmark className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{dict.guide.schemesLink}</span>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {guides.map((guide) => (
          <Link
            key={guide.slug}
            href={`/guide/${guide.slug}`}
            className="group flex flex-col justify-between rounded-2xl border border-border bg-surface p-5 transition-colors hover:border-primary/40"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <BookOpen className="h-5 w-5" aria-hidden="true" />
                </span>
                <Badge variant="neutral">
                  {guide.stages.length} {guide.stages.length === 1 ? "stage" : "stages"}
                </Badge>
              </div>
              <CardTitle className="mt-4 group-hover:text-primary">
                {guide.name[locale]}
              </CardTitle>
              <p className="mt-1 text-xs font-medium text-primary">
                {guide.season[locale]}
              </p>
              <CardDescription className="mt-2">
                {guide.overview[locale]}
              </CardDescription>
            </div>

            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
              {dict.guide.openGuide}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}

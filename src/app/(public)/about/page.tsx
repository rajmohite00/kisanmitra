"use client";

import Link from "next/link";
import { ArrowLeft, CheckCircle2, Globe2, Layers, Target } from "lucide-react";
import { Badge } from "@frontend/components/ui/badge";
import { buttonClasses } from "@frontend/components/ui/button";
import { Card, CardDescription, CardTitle } from "@frontend/components/ui/card";
import { useI18n } from "@frontend/i18n/provider";

export default function AboutPage() {
  const { dict } = useI18n();

  const trustPoints = [
    dict.about.trustItem1,
    dict.about.trustItem2,
    dict.about.trustItem3,
    dict.about.trustItem4,
  ];

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <Badge variant="primary">{dict.about.eyebrow}</Badge>

      <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl">
        {dict.about.title}
      </h1>

      <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
        {dict.about.lead}
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Card>
          <div
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary"
            aria-hidden="true"
          >
            <Target className="h-5 w-5" />
          </div>
          <CardTitle className="mt-4">{dict.about.missionHeading}</CardTitle>
          <CardDescription className="mt-2">
            {dict.about.missionBody}
          </CardDescription>
        </Card>

        <Card>
          <div
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/25 text-foreground"
            aria-hidden="true"
          >
            <Globe2 className="h-5 w-5" />
          </div>
          <CardTitle className="mt-4">{dict.about.languagesHeading}</CardTitle>
          <CardDescription className="mt-2">
            {dict.about.languagesBody}
          </CardDescription>
        </Card>
      </div>

      <Card className="mt-4">
        <CardTitle>{dict.about.trustHeading}</CardTitle>
        <ul className="mt-4 space-y-3">
          {trustPoints.map((point) => (
            <li key={point} className="flex items-start gap-3 text-sm text-foreground sm:text-base">
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="mt-4">
        <div
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-info/10 text-info"
          aria-hidden="true"
        >
          <Layers className="h-5 w-5" />
        </div>
        <CardTitle className="mt-4">{dict.about.roadmapHeading}</CardTitle>
        <CardDescription className="mt-2">
          {dict.about.roadmapBody}
        </CardDescription>
      </Card>

      <div className="mt-8">
        <Link
          href="/"
          className={buttonClasses({ variant: "secondary", size: "md" })}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {dict.about.ctaHome}
        </Link>
      </div>
    </div>
  );
}

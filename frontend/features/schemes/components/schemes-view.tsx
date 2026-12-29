"use client";

import Link from "next/link";
import { ArrowLeft, ExternalLink, ShieldCheck } from "lucide-react";
import { buttonClasses } from "@frontend/components/ui/button";
import { Card, CardDescription, CardTitle } from "@frontend/components/ui/card";
import { useI18n } from "@frontend/i18n/provider";
import type { GovernmentScheme } from "@backend/data/schemes-catalog";

export function SchemesView({ schemes }: { schemes: GovernmentScheme[] }) {
  const { locale, dict } = useI18n();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        href="/guide"
        className={buttonClasses({ variant: "ghost", className: "-ml-2" })}
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {dict.schemes.backToGuides}
      </Link>

      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {dict.schemes.title}
        </h1>
        <p className="mt-1.5 text-base text-muted">{dict.schemes.subtitle}</p>
      </div>

      <div className="space-y-4">
        {schemes.map((scheme) => (
          <Card key={scheme.slug} className="space-y-3">
            <CardTitle className="text-xl">{scheme.title[locale]}</CardTitle>
            <CardDescription className="text-foreground/90">
              {scheme.summary[locale]}
            </CardDescription>
            <p className="text-sm text-muted">
              <strong>{dict.schemes.eligibilityLabel}:</strong>{" "}
              {scheme.eligibilityNote[locale]}
            </p>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
              <span className="text-xs text-muted">
                {dict.schemes.lastChecked}: {scheme.lastChecked}
              </span>
              <a
                href={scheme.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClasses({ variant: "primary", size: "md" })}
              >
                {dict.schemes.openOfficial}
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </Card>
        ))}
      </div>

      <p className="flex items-start gap-2 text-xs text-muted sm:text-sm">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        <span>{dict.schemes.safetyNote}</span>
      </p>
    </div>
  );
}

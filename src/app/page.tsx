"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Globe2, ShieldCheck, Smartphone, Sprout } from "lucide-react";
import { Badge } from "@frontend/components/ui/badge";
import { buttonClasses } from "@frontend/components/ui/button";
import { Card, CardDescription, CardTitle } from "@frontend/components/ui/card";
import { useI18n } from "@frontend/i18n/provider";

export default function HomePage() {
  const { dict } = useI18n();

  const pillars = [
    {
      icon: Smartphone,
      title: dict.home.pillar1Title,
      body: dict.home.pillar1Body,
    },
    {
      icon: ShieldCheck,
      title: dict.home.pillar2Title,
      body: dict.home.pillar2Body,
    },
    {
      icon: Globe2,
      title: dict.home.pillar3Title,
      body: dict.home.pillar3Body,
    },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <section
        aria-labelledby="hero-heading"
        className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12"
      >
        <div className="lg:col-span-7">
          <Badge variant="accent" className="text-xs sm:text-sm">
            <Sprout className="h-4 w-4 text-primary" aria-hidden="true" />
            {dict.home.badge}
          </Badge>

          <h1
            id="hero-heading"
            className="mt-5 text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-5xl sm:leading-[1.15]"
          >
            {dict.home.headline}
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            {dict.home.subtitle}
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/market"
              className={buttonClasses({ variant: "primary", size: "lg" })}
            >
              {dict.nav.market}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/about"
              className={buttonClasses({ variant: "secondary", size: "lg" })}
            >
              {dict.home.primaryCta}
            </Link>
          </div>
        </div>

        <figure className="lg:col-span-5">
          <div className="overflow-hidden rounded-3xl border border-border bg-surface shadow-xs">
            <Image
              src="/images/hero-fields.svg"
              alt={dict.home.heroImageAlt}
              width={800}
              height={560}
              priority
              className="h-auto w-full object-cover"
            />
          </div>
          <figcaption className="mt-2.5 text-center text-sm text-muted lg:text-left">
            {dict.home.heroCaption}
          </figcaption>
        </figure>
      </section>

      <section
        id="principles"
        aria-labelledby="principles-heading"
        className="mt-14 scroll-mt-20 sm:mt-16"
      >
        <div className="max-w-2xl">
          <h2
            id="principles-heading"
            className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
          >
            {dict.home.principlesHeading}
          </h2>
          <p className="mt-2 text-base text-muted">
            {dict.home.principlesSubheading}
          </p>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <Card key={pillar.title}>
                <div
                  className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary"
                  aria-hidden="true"
                >
                  <Icon className="h-5 w-5" />
                </div>
                <CardTitle className="mt-4">{pillar.title}</CardTitle>
                <CardDescription className="mt-2">{pillar.body}</CardDescription>
              </Card>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="status-heading" className="mt-10 sm:mt-12">
        <Card className="border-primary/20 bg-primary/5">
          <CardTitle id="status-heading">{dict.home.statusHeading}</CardTitle>
          <CardDescription className="mt-2 text-foreground/85">
            {dict.home.statusBody}
          </CardDescription>
        </Card>
      </section>
    </div>
  );
}

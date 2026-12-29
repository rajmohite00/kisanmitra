"use client";

import Link from "next/link";
import { Leaf } from "lucide-react";
import { useI18n } from "@frontend/i18n/provider";

export function SiteFooter() {
  const { dict } = useI18n();

  return (
    <footer className="border-t border-border bg-surface pb-20 md:pb-0">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white"
            aria-hidden="true"
          >
            <Leaf className="h-4 w-4" />
          </span>
          <div>
            <p className="font-bold text-foreground">{dict.brand.name}</p>
            <p className="text-xs">{dict.footer.tagline}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
          <Link href="/market" className="hover:text-primary">
            {dict.nav.market}
          </Link>
          <Link href="/rates" className="hover:text-primary">
            {dict.nav.rates}
          </Link>
          <Link href="/weather" className="hover:text-primary">
            {dict.nav.weather}
          </Link>
          <Link href="/guide" className="hover:text-primary">
            {dict.guide.title}
          </Link>
          <Link href="/about" className="hover:text-primary">
            {dict.nav.about}
          </Link>
        </div>
      </div>
    </footer>
  );
}

"use client";

import Link from "next/link";
import { BrandLeafIcon } from "@frontend/components/layout/brand-logo";
import { useI18n } from "@frontend/i18n/provider";

export function SiteFooter() {
  const { dict } = useI18n();

  return (
    <footer className="border-t border-border bg-card-cream pb-24 md:pb-0">
      <div className="mx-auto flex max-w-[1280px] flex-col gap-4 px-4 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-10">
        <div className="flex items-center gap-2.5">
          <BrandLeafIcon className="h-5 w-6 text-primary" />
          <div>
            <p className="font-serif text-base font-bold text-heading">
              {dict.brand.name}
            </p>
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

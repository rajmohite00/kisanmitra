"use client";

import Link from "next/link";
import { useI18n } from "@frontend/i18n/provider";

export function SiteFooter() {
  const { dict } = useI18n();

  return (
    <footer className="border-t border-border bg-surface pb-20 md:pb-0">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div>
          <p className="font-semibold text-foreground">{dict.brand.name}</p>
          <p className="mt-0.5">{dict.footer.tagline}</p>
        </div>
        <div className="flex flex-col gap-1 sm:items-end">
          <p>{dict.footer.languagesNote}</p>
          <div className="flex items-center gap-4">
            <Link
              href="/about"
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              {dict.nav.about}
            </Link>
            <span>{dict.footer.phaseNote}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

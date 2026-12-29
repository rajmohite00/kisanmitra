"use client";

import { Globe } from "lucide-react";
import { BRAND, type SupportedLocale } from "@frontend/lib/config/brand";
import { LOCALE_META } from "@frontend/i18n/config";
import { useI18n } from "@frontend/i18n/provider";

export function LanguageSwitcher() {
  const { locale, dict, setLocale } = useI18n();

  return (
    <div className="relative inline-flex items-center">
      <Globe
        className="pointer-events-none absolute left-2.5 h-4 w-4 text-primary sm:left-3"
        aria-hidden="true"
      />
      <label htmlFor="language-switcher" className="sr-only">
        {dict.common.switchLanguage}
      </label>
      <select
        id="language-switcher"
        value={locale}
        onChange={(e) => setLocale(e.target.value as SupportedLocale)}
        aria-label={dict.common.switchLanguage}
        className="min-h-[40px] min-w-[100px] cursor-pointer appearance-none rounded-lg border border-border bg-surface py-1.5 pr-6 pl-8 text-xs font-medium text-foreground transition-colors hover:bg-card-cream sm:min-w-[112px] sm:pr-7 sm:pl-9 sm:text-sm"
      >
        {BRAND.supportedLocales.map((code) => (
          <option key={code} value={code}>
            {LOCALE_META[code].nativeLabel}
          </option>
        ))}
      </select>
      <span
        className="pointer-events-none absolute right-2.5 text-xs text-muted"
        aria-hidden="true"
      >
        ▾
      </span>
    </div>
  );
}

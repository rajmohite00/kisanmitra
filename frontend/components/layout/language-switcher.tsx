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
        className="pointer-events-none absolute left-3 h-4 w-4 text-primary"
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
        className="min-h-[44px] cursor-pointer appearance-none rounded-xl border border-border bg-surface py-2 pr-7 pl-9 text-sm font-medium text-foreground transition-colors hover:bg-background"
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

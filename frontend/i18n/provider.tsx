"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import {
  LOCALE_COOKIE_NAME,
  LOCALE_META,
  normalizeLocale,
} from "@frontend/i18n/config";
import { getDictionary, type Dictionary } from "@frontend/i18n/dictionary";
import type { SupportedLocale } from "@frontend/lib/config/brand";

interface I18nContextValue {
  locale: SupportedLocale;
  dict: Dictionary;
  setLocale: (next: SupportedLocale) => void;
}

const I18nContext = createContext<I18nContextValue | null>(null);

interface I18nProviderProps {
  initialLocale: SupportedLocale;
  children: React.ReactNode;
}

export function I18nProvider({ initialLocale, children }: I18nProviderProps) {
  const router = useRouter();
  const [locale, setLocaleState] = useState<SupportedLocale>(
    normalizeLocale(initialLocale),
  );

  useEffect(() => {
    document.documentElement.lang = LOCALE_META[locale].htmlLang;
  }, [locale]);

  const setLocale = useCallback(
    (next: SupportedLocale) => {
      const normalized = normalizeLocale(next);
      if (normalized === locale) return;

      document.cookie = `${LOCALE_COOKIE_NAME}=${normalized}; path=/; max-age=31536000; SameSite=Lax`;
      document.documentElement.lang = LOCALE_META[normalized].htmlLang;
      setLocaleState(normalized);
      router.refresh();
    },
    [locale, router],
  );

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      dict: getDictionary(locale),
      setLocale,
    }),
    [locale, setLocale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error("useI18n must be used within an I18nProvider");
  }
  return ctx;
}

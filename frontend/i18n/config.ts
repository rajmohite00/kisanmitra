import { BRAND, type SupportedLocale } from "@frontend/lib/config/brand";

export const LOCALE_COOKIE_NAME = "kisanmitra_locale";

export const LOCALE_META: Record<
  SupportedLocale,
  { label: string; nativeLabel: string; htmlLang: string; intlLocale: string }
> = {
  en: {
    label: "English",
    nativeLabel: "English",
    htmlLang: "en",
    intlLocale: "en-IN",
  },
  hi: {
    label: "Hindi",
    nativeLabel: "हिन्दी",
    htmlLang: "hi",
    intlLocale: "hi-IN",
  },
  mr: {
    label: "Marathi",
    nativeLabel: "मराठी",
    htmlLang: "mr",
    intlLocale: "mr-IN",
  },
};

export function isSupportedLocale(value: unknown): value is SupportedLocale {
  return (
    typeof value === "string" &&
    (BRAND.supportedLocales as readonly string[]).includes(value)
  );
}

export function normalizeLocale(value: unknown): SupportedLocale {
  if (isSupportedLocale(value)) {
    return value;
  }
  return BRAND.defaultLocale;
}

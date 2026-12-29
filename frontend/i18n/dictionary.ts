import en from "@frontend/i18n/locales/en.json";
import hi from "@frontend/i18n/locales/hi.json";
import mr from "@frontend/i18n/locales/mr.json";
import type { SupportedLocale } from "@frontend/lib/config/brand";

export type Dictionary = typeof en;

const DICTIONARIES: Record<SupportedLocale, Dictionary> = {
  en,
  hi,
  mr,
};

export function getDictionary(locale: SupportedLocale): Dictionary {
  return DICTIONARIES[locale];
}

import type { SupportedLocale } from "@frontend/lib/config/brand";

export const SPEECH_LANG_MAP: Record<SupportedLocale, string> = {
  en: "en-IN",
  hi: "hi-IN",
  mr: "mr-IN",
};

export function getSpeechLang(locale: SupportedLocale): string {
  return SPEECH_LANG_MAP[locale] ?? "en-IN";
}

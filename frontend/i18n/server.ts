import { cookies } from "next/headers";
import { LOCALE_COOKIE_NAME, normalizeLocale } from "@frontend/i18n/config";
import { getDictionary, type Dictionary } from "@frontend/i18n/dictionary";
import type { SupportedLocale } from "@frontend/lib/config/brand";

export async function getServerLocale(): Promise<SupportedLocale> {
  const cookieStore = await cookies();
  return normalizeLocale(cookieStore.get(LOCALE_COOKIE_NAME)?.value);
}

export async function getServerI18n(): Promise<{
  locale: SupportedLocale;
  dict: Dictionary;
}> {
  const locale = await getServerLocale();
  return { locale, dict: getDictionary(locale) };
}

import { describe, expect, it } from "vitest";
import en from "@frontend/i18n/locales/en.json";
import hi from "@frontend/i18n/locales/hi.json";
import mr from "@frontend/i18n/locales/mr.json";
import { isSupportedLocale, normalizeLocale } from "@frontend/i18n/config";
import { getDictionary } from "@frontend/i18n/dictionary";

function collectLeafKeys(obj: Record<string, unknown>, prefix = ""): string[] {
  const keys: string[] = [];
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === "object" && !Array.isArray(value)) {
      keys.push(...collectLeafKeys(value as Record<string, unknown>, fullKey));
    } else {
      keys.push(fullKey);
    }
  }
  return keys.sort();
}

function collectEmptyValues(
  obj: Record<string, unknown>,
  prefix = "",
): string[] {
  const empty: string[] = [];
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === "object" && !Array.isArray(value)) {
      empty.push(...collectEmptyValues(value as Record<string, unknown>, fullKey));
    } else if (typeof value !== "string" || value.trim().length === 0) {
      empty.push(fullKey);
    }
  }
  return empty;
}

describe("i18n dictionaries and config", () => {
  const enKeys = collectLeafKeys(en);
  const hiKeys = collectLeafKeys(hi);
  const mrKeys = collectLeafKeys(mr);

  it("keeps identical translation keys across en, hi, and mr", () => {
    expect(hiKeys).toEqual(enKeys);
    expect(mrKeys).toEqual(enKeys);
  });

  it("has no empty translation strings", () => {
    expect(collectEmptyValues(en)).toEqual([]);
    expect(collectEmptyValues(hi)).toEqual([]);
    expect(collectEmptyValues(mr)).toEqual([]);
  });

  it("normalizes supported and unknown locales safely", () => {
    expect(isSupportedLocale("en")).toBe(true);
    expect(isSupportedLocale("hi")).toBe(true);
    expect(isSupportedLocale("mr")).toBe(true);
    expect(isSupportedLocale("fr")).toBe(false);
    expect(normalizeLocale("mr")).toBe("mr");
    expect(normalizeLocale("unknown")).toBe("en");
    expect(normalizeLocale(undefined)).toBe("en");
  });

  it("returns matching dictionary per locale", () => {
    expect(getDictionary("en").nav.home).toBe("Home");
    expect(getDictionary("hi").nav.home).toBe("होम");
    expect(getDictionary("mr").nav.home).toBe("मुख्यपृष्ठ");
  });
});

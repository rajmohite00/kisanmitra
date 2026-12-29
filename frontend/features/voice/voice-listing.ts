import type { QuantityUnit } from "@backend/domain/marketplace";

export interface ParsedVoiceListingDraft {
  cropSlug?: string;
  quantity?: number;
  unit?: QuantityUnit;
  pricePerUnit?: number;
}

const CROP_KEYWORDS: Array<{ slug: string; terms: string[] }> = [
  { slug: "onion", terms: ["onion", "kanda", "pyaz", "pyaaz", "प्याज", "प्याज़", "कांदा"] },
  { slug: "wheat", terms: ["wheat", "gehu", "gahu", "gehun", "गेहूं", "गेहूँ", "गहू"] },
  { slug: "soybean", terms: ["soybean", "soya", "soyabean", "सोयाबीन"] },
  { slug: "tomato", terms: ["tomato", "tamatar", "टमाटर", "टोमॅटो"] },
  { slug: "cotton", terms: ["cotton", "kapas", "kapus", "कपास", "कापूस"] },
  { slug: "sugarcane", terms: ["sugarcane", "ganna", "oos", "गन्ना", "ऊस"] },
  { slug: "rice", terms: ["rice", "paddy", "dhan", "chawal", "bhat", "धान", "चावल", "भात"] },
];

const QUINTAL_TERMS = ["quintal", "qtl", "क्विंटल"];
const KG_TERMS = ["kg", "kilo", "kilogram", "किलो"];

/**
 * Extracts proposed listing fields from spoken text.
 * ONLY prefills the draft form — NEVER publishes a listing automatically.
 */
export function parseVoiceListingDraft(
  transcript: string,
): ParsedVoiceListingDraft {
  const clean = transcript.trim().toLowerCase();
  const draft: ParsedVoiceListingDraft = {};

  if (!clean) return draft;

  for (const item of CROP_KEYWORDS) {
    if (item.terms.some((term) => clean.includes(term))) {
      draft.cropSlug = item.slug;
      break;
    }
  }

  if (QUINTAL_TERMS.some((term) => clean.includes(term))) {
    draft.unit = "quintal";
  } else if (KG_TERMS.some((term) => clean.includes(term))) {
    draft.unit = "kg";
  }

  // Extract numeric tokens in order: first positive number = quantity;
  // second number (typically after "at"/"@"/"rs"/"rupees"/"रुपये") = price.
  const numbers = Array.from(clean.matchAll(/\d+(?:\.\d+)?/g)).map((m) =>
    Number(m[0]),
  );

  if (numbers[0] !== undefined && Number.isFinite(numbers[0]) && numbers[0] > 0) {
    draft.quantity = numbers[0];
  }
  if (numbers[1] !== undefined && Number.isFinite(numbers[1]) && numbers[1] > 0) {
    draft.pricePerUnit = numbers[1];
  }

  return draft;
}

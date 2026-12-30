const CROP_SYNONYMS: Record<string, string[]> = {
  onion: [
    "onion",
    "kanda",
    "pyaz",
    "pyaaz",
    "प्याज",
    "प्याज़",
    "कांदा",
    "कांद्याला",
    "कांद्याचे",
    "कांद्याचा",
    "कांद्याची",
    "kandy",
    "kandya",
    "onions",
    "pyaj",
  ],
  wheat: [
    "wheat",
    "gehu",
    "gahu",
    "gehun",
    "गेहू",
    "गव्हाला",
    "गव्हाचा",
    "गेहूं",
    "गेहूँ",
    "गहू",
  ],
  soybean: ["soybean", "soya", "soyabean", "सोयाबीन"],
  tomato: ["tomato", "tamatar", "टमाटर", "टोमॅटो", "tomatoes"],
  cotton: ["cotton", "kapas", "kapus", "कपास", "कापूस"],
  rice: [
    "rice",
    "paddy",
    "dhan",
    "chawal",
    "bhat",
    "tandul",
    "धान",
    "चावल",
    "भात",
    "तांदूळ",
  ],
};

export function mentions(text: string, term: string) {
  const words = text.normalize("NFC").replace(/[^\p{L}\p{M}\p{N}-]+/gu, " ");
  return (" " + words + " ").includes(" " + term.normalize("NFC") + " ");
}

export function detectCropSlug(query: string): string | null {
  const q = query.trim().toLowerCase();
  for (const [slug, synonyms] of Object.entries(CROP_SYNONYMS)) {
    if (synonyms.some((syn) => mentions(q, syn))) return slug;
  }
  return null;
}

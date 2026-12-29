import type { SupportedLocale } from "@frontend/lib/config/brand";
import { CROP_GUIDES } from "@backend/data/guides-catalog";
import { GOVERNMENT_SCHEMES } from "@backend/data/schemes-catalog";
import {
  buildYouTubeSearchUrl,
  VIDEO_SEARCH_TOPICS,
} from "@backend/data/videos-catalog";

export type KnowledgeRoute = "guides" | "schemes" | "rates" | "general";

export interface RetrievedCitation {
  id: string;
  title: string;
  snippet: string;
  href: string;
  sourceName: string;
  score: number;
}

export interface RagResult {
  route: KnowledgeRoute;
  confidence: "high" | "medium" | "low";
  citations: RetrievedCitation[];
  suggestedVideoSearch: { title: string; url: string } | null;
}

const CROP_SYNONYMS: Record<string, string[]> = {
  onion: ["onion", "kanda", "pyaz", "pyaaz", "प्याज", "प्याज़", "कांदा"],
  wheat: ["wheat", "gehu", "gahu", "gehun", "गेहूं", "गेहूँ", "गहू"],
  soybean: ["soybean", "soya", "soyabean", "सोयाबीन"],
  tomato: ["tomato", "tamatar", "टमाटर", "टोमॅटो"],
  cotton: ["cotton", "kapas", "kapus", "कपास", "कापूस"],
  rice: ["rice", "paddy", "dhan", "chawal", "bhat", "tandul", "धान", "चावल", "भात", "तांदूळ"],
};

const SCHEME_KEYWORDS = [
  "scheme",
  "yojana",
  "pm-kisan",
  "pmkisan",
  "pmfby",
  "bima",
  "insurance",
  "soil health",
  "योजना",
  "बीमा",
  "विमा",
  "पीएम",
  "किसान",
];

const RATE_KEYWORDS = [
  "mandi",
  "rate",
  "price",
  "bhav",
  "bazaar",
  "market",
  "भाव",
  "मंडी",
  "दर",
  "बाजारभाव",
];

export function routeFarmingQuery(query: string): KnowledgeRoute {
  const q = query.trim().toLowerCase();
  if (SCHEME_KEYWORDS.some((kw) => q.includes(kw))) return "schemes";
  if (RATE_KEYWORDS.some((kw) => q.includes(kw))) return "rates";
  for (const synonyms of Object.values(CROP_SYNONYMS)) {
    if (synonyms.some((syn) => q.includes(syn))) return "guides";
  }
  return "general";
}

function detectCropSlug(query: string): string | null {
  const q = query.trim().toLowerCase();
  for (const [slug, synonyms] of Object.entries(CROP_SYNONYMS)) {
    if (synonyms.some((syn) => q.includes(syn))) return slug;
  }
  return null;
}

export function retrieveRelevantKnowledge(
  query: string,
  locale: SupportedLocale,
): RagResult {
  const q = query.trim().toLowerCase();
  const route = routeFarmingQuery(q);
  const cropSlug = detectCropSlug(q);
  const citations: RetrievedCitation[] = [];

  if (route === "schemes" || q.includes("card")) {
    for (const scheme of GOVERNMENT_SCHEMES) {
      let score = 0.4;
      if (q.includes(scheme.slug) || q.includes(scheme.title.en.toLowerCase())) {
        score = 0.95;
      } else if (SCHEME_KEYWORDS.some((kw) => q.includes(kw))) {
        score = 0.72;
      }
      citations.push({
        id: `scheme-${scheme.slug}`,
        title: scheme.title[locale],
        snippet: scheme.summary[locale],
        href: "/schemes",
        sourceName: scheme.officialUrl,
        score,
      });
    }
  }

  if (route === "guides" || cropSlug) {
    for (const guide of CROP_GUIDES) {
      if (cropSlug && guide.slug !== cropSlug) continue;
      const firstStage = guide.stages[0];
      citations.push({
        id: `guide-${guide.slug}`,
        title: guide.name[locale],
        snippet: firstStage
          ? `${firstStage.title[locale]}: ${firstStage.summary[locale]}`
          : guide.overview[locale],
        href: `/guide/${guide.slug}`,
        sourceName: guide.sourceName,
        score: cropSlug === guide.slug ? 0.92 : 0.65,
      });
    }
  }

  if (route === "rates") {
    citations.push({
      id: "rates-page",
      title:
        locale === "hi"
          ? "मंडी संदर्भ भाव"
          : locale === "mr"
            ? "बाजारभाव संदर्भ"
            : "Mandi Reference Rates",
      snippet:
        locale === "hi"
          ? "KisanMitra मंडी भाव पृष्ठ पर न्यूनतम, मॉडल और अधिकतम संदर्भ दरें देखें।"
          : locale === "mr"
            ? "KisanMitra बाजारभाव पानावर किमान, मॉडेल आणि कमाल संदर्भ दर पाहा."
            : "Check min, modal, and max reference rates on the KisanMitra Mandi Rates page.",
      href: "/rates",
      sourceName: "KisanMitra /rates",
      score: 0.85,
    });
  }

  const sorted = citations.sort((a, b) => b.score - a.score).slice(0, 3);
  const topScore = sorted[0]?.score ?? 0;
  const confidence: RagResult["confidence"] =
    topScore >= 0.8 ? "high" : topScore >= 0.6 ? "medium" : "low";

  const matchedVideo =
    VIDEO_SEARCH_TOPICS.find((v) => cropSlug && v.cropSlug === cropSlug) ??
    (route === "schemes"
      ? VIDEO_SEARCH_TOPICS.find((v) => v.topic === "schemes")
      : undefined);

  return {
    route,
    confidence,
    citations: sorted,
    suggestedVideoSearch: matchedVideo
      ? {
          title: matchedVideo.titles[locale],
          url: buildYouTubeSearchUrl(matchedVideo.queries[locale]),
        }
      : null,
  };
}

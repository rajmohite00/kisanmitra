import { detectCropSlug, mentions } from "@backend/domain/crop-query";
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
  "पीएम किसान",
  "pm kisan",
];

const RATE_KEYWORDS = [
  "mandi",
  "rate",
  "rates",
  "daam",
  "दाम",
  "क़ीमत",
  "कीमत",
  "मंडीभाव",
  "भावाचा",
  "किंमत",
  "price",
  "prices",
  "bhaav",
  "bhav",
  "bazaar",
  "market",
  "भाव",
  "मंडी",
  "दर",
  "बाजारभाव",
];

const stageTopics = [
  {
    match:
      /harvest|curing|cure|storag|drying|sukh|katai|काढणी|कटाई|सुखा|भंडार|साठव|सुकव|कापणी|तोड़|तोडणी/,
    ids: ["harvest", "pick", "crate", "care"],
  },
  {
    match: /irrigat|water|paani|pani|sinchai|पानी|पाणी|सिंच|नमी|ओलावा/,
    ids: ["water", "care"],
  },
  {
    match: /seed|sow|soil|planting|माती|मिट्टी|बुवाई|पेरणी|बीज|रोप/,
    ids: ["soil", "sow", "prep", "nursery"],
  },
  { match: /flower|pod|फूल|फुलोरा|शेंग/, ids: ["pod"] },
];

export function routeFarmingQuery(query: string): KnowledgeRoute {
  const q = query.trim().toLowerCase();
  if (SCHEME_KEYWORDS.some((kw) => mentions(q, kw))) return "schemes";
  if (RATE_KEYWORDS.some((kw) => mentions(q, kw))) return "rates";
  return detectCropSlug(q) ? "guides" : "general";
}

export function retrieveRelevantKnowledge(
  query: string,
  locale: SupportedLocale,
  previousQuestions: string[] = [],
): RagResult {
  const q = query.trim().toLowerCase();
  const intent = routeFarmingQuery(q);
  const topic = stageTopics.find((t) => t.match.test(q));
  const cropSlug =
    detectCropSlug(q) ??
    (topic && intent === "general"
      ? previousQuestions.slice(-3).reverse().map(detectCropSlug).find(Boolean)
      : null);
  const route = cropSlug && intent === "general" ? "guides" : intent;
  const citations: RetrievedCitation[] = [];

  if (route === "schemes" || q.includes("card")) {
    for (const scheme of GOVERNMENT_SCHEMES) {
      let score = 0.4;
      if (
        q.includes(scheme.slug) ||
        q.includes(scheme.title.en.toLowerCase())
      ) {
        score = 0.95;
      } else if (SCHEME_KEYWORDS.some((kw) => mentions(q, kw))) {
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

  if (route === "guides") {
    for (const guide of CROP_GUIDES) {
      if (cropSlug && guide.slug !== cropSlug) continue;
      const stage = guide.stages.find((s) => topic?.ids.includes(s.id));
      citations.push({
        id: `guide-${guide.slug}`,
        title: guide.name[locale],
        snippet: stage
          ? `${stage.title[locale]}: ${stage.summary[locale]}`
          : guide.overview[locale],
        href: `/guide/${guide.slug}`,
        sourceName: guide.sourceName,
        score: cropSlug === guide.slug ? 0.92 : 0.65,
      });
    }
  }

  if (
    route === "general" &&
    /\b(weather|rain|mausam|barish|baarish|paus)\b|मौसम|हवामान|पाऊस|बारिश|वर्षा/u.test(
      q,
    )
  ) {
    citations.push({
      id: "weather",
      href: "/weather",
      sourceName: "Open-Meteo",
      score: 0.9,
      title: { en: "Weather", hi: "मौसम", mr: "हवामान" }[locale],
      snippet: {
        en: "Choose a district on the weather page to check rain chances for the next seven days.",
        hi: "अगले सात दिन बारिश की संभावना देखने के लिए मौसम पेज पर अपना ज़िला चुनें।",
        mr: "पुढील सात दिवस पावसाची शक्यता पाहण्यासाठी हवामान पानावर जिल्हा निवडा.",
      }[locale],
    });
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
      href: cropSlug ? `/rates?crop=${cropSlug}` : "/rates",
      sourceName: "KisanMitra /rates",
      score: 0.85,
    });
  }

  const sorted = citations.sort((a, b) => b.score - a.score).slice(0, 3);
  const topScore = sorted[0]?.score ?? 0;
  const confidence: RagResult["confidence"] =
    topScore >= 0.8 ? "high" : topScore >= 0.6 ? "medium" : "low";

  const matchedVideo =
    VIDEO_SEARCH_TOPICS.find(
      (v) => route === "guides" && cropSlug && v.cropSlug === cropSlug,
    ) ??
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

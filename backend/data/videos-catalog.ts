import type { SupportedLocale } from "@frontend/lib/config/brand";

export type VideoTopic =
  | "modern"
  | "organic"
  | "drip"
  | "protection"
  | "schemes";

export interface VerifiedYouTubeVideo {
  id: string;
  youtubeVideoId: string;
  title: string;
  channel: string;
  locale: SupportedLocale;
  topic: VideoTopic;
  cropSlug: string | null;
  verifiedAt: string;
}

export interface VideoSearchCard {
  id: string;
  topic: VideoTopic;
  cropSlug: string | null;
  titles: Record<SupportedLocale, string>;
  descriptions: Record<SupportedLocale, string>;
  queries: Record<SupportedLocale, string>;
}

const YOUTUBE_ID_REGEX = /^[A-Za-z0-9_-]{11}$/;

export function isValidYouTubeVideoId(videoId: string): boolean {
  return YOUTUBE_ID_REGEX.test(videoId.trim());
}

export function buildYouTubeWatchUrl(videoId: string): string | null {
  if (!isValidYouTubeVideoId(videoId)) return null;
  return `https://www.youtube.com/watch?v=${encodeURIComponent(videoId.trim())}`;
}

export function buildYouTubeEmbedUrl(videoId: string): string | null {
  if (!isValidYouTubeVideoId(videoId)) return null;
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId.trim())}?rel=0`;
}

export function buildYouTubeSearchUrl(query: string): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query.trim())}`;
}

/**
 * Real YouTube video IDs verified via YouTube's official oEmbed endpoint
 * (embeddable, live, title & channel matched verbatim).
 * Last verified: 2026-12-30.
 */
export const VERIFIED_YOUTUBE_VIDEOS: VerifiedYouTubeVideo[] = [
  {
    id: "vid-drip-en",
    youtubeVideoId: "16ZFQHA1_VE",
    title:
      "Drip Irrigation Explained | How KSNM Drip Tape Works for Onion & Chilli Farming",
    channel: "KSNM Drip",
    locale: "en",
    topic: "drip",
    cropSlug: "onion",
    verifiedAt: "2026-12-30",
  },
  {
    id: "vid-drip-hi",
    youtubeVideoId: "DYeSyhHaSNA",
    title:
      "प्याज की खेती में ड्रिप का कमाल! पानी भी बचा, उत्पादन भी बढ़ा",
    channel: "fasal focus",
    locale: "hi",
    topic: "drip",
    cropSlug: "onion",
    verifiedAt: "2026-12-30",
  },
  {
    id: "vid-drip-mr",
    youtubeVideoId: "CIckd4HwcjU",
    title:
      "ठिबक सिंचन वरती कांदा लागवड करताय मग शास्त्र समजून घ्या | डॉ. संदीप घोले",
    channel: "Sandip Pyaz Bio Organics",
    locale: "mr",
    topic: "drip",
    cropSlug: "onion",
    verifiedAt: "2026-12-30",
  },
  {
    id: "vid-organic-en",
    youtubeVideoId: "1IlDnf3v94w",
    title: "Organic Vermicompost Farming — Natural Preparation Guide",
    channel: "Shraman Organics",
    locale: "en",
    topic: "organic",
    cropSlug: null,
    verifiedAt: "2026-12-30",
  },
  {
    id: "vid-organic-hi",
    youtubeVideoId: "gksTs72L7sc",
    title: "कैसे शुरू करें वर्मीकम्पोस्ट व्यवसाय? | Organic Farming",
    channel: "Kisan of India",
    locale: "hi",
    topic: "organic",
    cropSlug: null,
    verifiedAt: "2026-12-30",
  },
  {
    id: "vid-organic-mr",
    youtubeVideoId: "sl3JLJ3vPHo",
    title: "सेंद्रिय शेतीला संजीवनी देणारे गांडुळ खत कसे तयार करायचे",
    channel: "The News Field",
    locale: "mr",
    topic: "organic",
    cropSlug: null,
    verifiedAt: "2026-12-30",
  },
  {
    id: "vid-modern-en",
    youtubeVideoId: "B8GisW0crYc",
    title: "Zero Tillage Wheat Cultivation",
    channel: "barun roy",
    locale: "en",
    topic: "modern",
    cropSlug: "wheat",
    verifiedAt: "2026-12-30",
  },
  {
    id: "vid-modern-hi",
    youtubeVideoId: "uNaAKfU-FZ4",
    title: "Wheat Cultivation in Hindi | गेहूँ की खेती की पूरी जानकारी",
    channel: "Agro Love",
    locale: "hi",
    topic: "modern",
    cropSlug: "wheat",
    verifiedAt: "2026-12-30",
  },
  {
    id: "vid-protection-hi",
    youtubeVideoId: "5AmZFr-F3Y8",
    title: "टमाटर की फसल में डंडे लगाने का काम | Tomato Staking for Higher Yield",
    channel: "SHYAMAZING",
    locale: "hi",
    topic: "protection",
    cropSlug: "tomato",
    verifiedAt: "2026-12-30",
  },
  {
    id: "vid-protection-mr",
    youtubeVideoId: "lPSbegV8vwk",
    title: "उन्हाळी टोमॅटो लागवड: कधी करावी? संपूर्ण मार्गदर्शन",
    channel: "NextGen Farming",
    locale: "mr",
    topic: "protection",
    cropSlug: "tomato",
    verifiedAt: "2026-12-30",
  },
  {
    id: "vid-schemes-hi",
    youtubeVideoId: "dSS4wQkRWjI",
    title: "PMFBY Explained | हर फसल पर सुरक्षा की गारंटी | Crop Insurance Scheme",
    channel: "Agri Coaching Chandigarh",
    locale: "hi",
    topic: "schemes",
    cropSlug: null,
    verifiedAt: "2026-12-30",
  },
  {
    id: "vid-schemes-mr",
    youtubeVideoId: "HunhlIvbGYw",
    title: "शेतकऱ्यांसाठी रक्षण कवच – प्रधानमंत्री पीक विमा योजना संपूर्ण माहिती",
    channel: "DIGITAL MAULI",
    locale: "mr",
    topic: "schemes",
    cropSlug: null,
    verifiedAt: "2026-12-30",
  },
];

export const VIDEO_SEARCH_TOPICS: VideoSearchCard[] = [
  {
    id: "topic-drip-onion",
    topic: "drip",
    cropSlug: "onion",
    titles: {
      en: "Drip irrigation for onion farming",
      hi: "प्याज़ की खेती में ड्रिप सिंचाई",
      mr: "कांदा लागवडीसाठी ठिबक सिंचन",
    },
    descriptions: {
      en: "Search practical field demonstrations on saving water and improving bulb uniformity.",
      hi: "पानी बचाने और समान कंद विकास के लिए व्यावहारिक वीडियो खोजें।",
      mr: "पाण्याची बचत आणि एकसमान कांदा वाढीसाठी प्रत्यक्ष व्हिडिओ शोधा.",
    },
    queries: {
      en: "onion drip irrigation farming India ICAR KVK",
      hi: "प्याज खेती ड्रिप सिंचाई ICAR KVK हिंदी",
      mr: "कांदा ठिबक सिंचन शेती मराठी",
    },
  },
  {
    id: "topic-organic-soil",
    topic: "organic",
    cropSlug: null,
    titles: {
      en: "Organic compost & soil health practices",
      hi: "जैविक खाद और मिट्टी स्वास्थ्य",
      mr: "सेंद्रिय खत आणि माती आरोग्य",
    },
    descriptions: {
      en: "Explore vermicompost, mulching, and soil testing guidance from agricultural educators.",
      hi: "केंचुआ खाद, मल्चिंग और मिट्टी परीक्षण के वीडियो खोजें।",
      mr: "गांडूळ खत, आच्छादन आणि माती परीक्षण मार्गदर्शन शोधा.",
    },
    queries: {
      en: "organic farming compost soil health India KVK",
      hi: "जैविक खेती केंचुआ खाद मिट्टी स्वास्थ्य हिंदी",
      mr: "सेंद्रिय शेती गांडूळ खत मराठी",
    },
  },
  {
    id: "topic-modern-wheat",
    topic: "modern",
    cropSlug: "wheat",
    titles: {
      en: "Modern sowing & moisture care for wheat",
      hi: "गेहूँ की आधुनिक बुवाई और सिंचाई",
      mr: "गहू आधुनिक पेरणी व पाणी व्यवस्थापन",
    },
    descriptions: {
      en: "Find line sowing, raised bed, and grain drying tips for wheat growers.",
      hi: "कतार बुवाई, बेड पद्धति और अनाज सुखाने की तकनीक खोजें।",
      mr: "ओळीतील पेरणी आणि धान्य वाळवण्याचे आधुनिक तंत्र शोधा.",
    },
    queries: {
      en: "modern wheat farming India zero tillage KVK",
      hi: "गेहूं आधुनिक खेती बुवाई सिंचाई हिंदी",
      mr: "गहू आधुनिक शेती मराठी",
    },
  },
  {
    id: "topic-protection-tomato",
    topic: "protection",
    cropSlug: "tomato",
    titles: {
      en: "Preventive care & staking in tomato",
      hi: "टमाटर में रोग रोकथाम और स्टेकिंग",
      mr: "टोमॅटो मधील प्रतिबंधात्मक काळजी व आधार",
    },
    descriptions: {
      en: "Watch safe preventive hygiene, airflow, and crate handling demonstrations.",
      hi: "सुरक्षित देखभाल, हवादार स्टेकिंग और क्रेट पैकिंग के वीडियो खोजें।",
      mr: "सुरक्षित काळजी, स्टेकिंग आणि क्रेट हाताळणीचे व्हिडिओ शोधा.",
    },
    queries: {
      en: "tomato staking preventive care farming India",
      hi: "टमाटर स्टेकिंग सुरक्षित देखभाल खेती हिंदी",
      mr: "टोमॅटो स्टेकिंग शेती माहिती मराठी",
    },
  },
  {
    id: "topic-schemes-pmfby",
    topic: "schemes",
    cropSlug: null,
    titles: {
      en: "Understanding PM-KISAN, PMFBY & Soil Health Card",
      hi: "PM-KISAN, PMFBY और मृदा स्वास्थ्य कार्ड की जानकारी",
      mr: "PM-KISAN, PMFBY आणि मृदा आरोग्य पत्रिका माहिती",
    },
    descriptions: {
      en: "Find official educational explainers about farmer welfare schemes.",
      hi: "सरकारी किसान योजनाओं की आधिकारिक शैक्षणिक जानकारी खोजें।",
      mr: "सरकारी शेतकरी योजनांची माहितीपर व्हिडिओ शोधा.",
    },
    queries: {
      en: "PM KISAN PMFBY Soil Health Card official guide",
      hi: "PM KISAN PMFBY मृदा स्वास्थ्य कार्ड जानकारी हिंदी",
      mr: "पीएम किसान पीक विमा योजना माहिती मराठी",
    },
  },
];

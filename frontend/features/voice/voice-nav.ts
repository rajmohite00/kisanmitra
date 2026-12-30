import { detectCropSlug } from "@backend/domain/crop-query";
export interface VoiceNavMatch {
  href: string;
  label: string;
}

const VOICE_NAV_RULES: Array<{
  href: string;
  hi: string;
  mr: string;
  label: string;
  keywords: string[];
}> = [
  {
    href: "/assistant/doctor",
    label: "Crop Doctor",
    hi: "फसल की जाँच",
    mr: "पीक तपासणी",
    keywords: [
      "crop doctor",
      "photo check",
      "फसल की जाँच",
      "पीक तपासणी",
      "फोटो",
      "photo",
      "फोटो जांच",
      "क्रॉप डॉक्टर",
      "पिकाचा फोटो",
    ],
  },
  {
    href: "/assistant",
    label: "Assistant",
    hi: "सहायक",
    mr: "सहाय्यक",
    keywords: ["assistant", "chatbot", "ask ai", "सहायक"],
  },
  {
    href: "/rates/calculator",
    label: "Selling Calculator",
    hi: "बिक्री का हिसाब",
    mr: "विक्रीचा हिशोब",
    keywords: ["calculator", "profit", "कैलकुलेटर", "नफा", "मुनाफा"],
  },
  {
    href: "/rates",
    label: "Mandi Rates",
    hi: "मंडी भाव",
    mr: "बाजारभाव",
    keywords: [
      "mandi",
      "rate",
      "rates",
      "price",
      "bhav",
      "bhaav",
      "daam",
      "दाम",
      "कीमत",
      "किंमत",
      "मंडी",
      "भाव",
      "बाजारभाव",
      "दर",
      "कितना भाव",
      "भाव दाखवा",
      "भाव बताओ",
    ],
  },
  {
    href: "/market/demand",
    label: "Buyer Demand",
    hi: "खरीदार खोजें",
    mr: "खरेदीदार शोधा",
    keywords: [
      "demand",
      "buyer request",
      "buyer",
      "माँग",
      "खरीदार",
      "kharidar",
      "मागणी",
      "खरेदीदार",
    ],
  },
  {
    href: "/market/matches",
    label: "Smart Matches",
    hi: "मिलते खरीदार",
    mr: "योग्य खरेदीदार",
    keywords: ["match", "smart match", "मिलान", "जोड्या"],
  },
  {
    href: "/market/groups",
    label: "Selling Groups",
    hi: "बिक्री समूह",
    mr: "विक्री गट",
    keywords: ["group", "collective", "समूह", "गट", "सामूहिक"],
  },
  {
    href: "/sell",
    label: "Sell Crop",
    hi: "फसल बेचें",
    mr: "पीक विका",
    keywords: [
      "sell",
      "bech",
      "बेच",
      "बेचना",
      "बेचनी",
      "बेचें",
      "बेचने",
      "bechna",
      "bechni",
      "vikaycha",
      "विकायचं",
      "विकायची",
      "विकायचे",
      "विकायचा",
      "विका",
    ],
  },
  {
    href: "/weather",
    label: "Weather",
    hi: "मौसम",
    mr: "हवामान",
    keywords: [
      "weather",
      "rain",
      "बारिश",
      "वर्षा",
      "बारिश होगी",
      "पावसाचा",
      "barish",
      "baarish",
      "paus",
      "mausam",
      "मौसम",
      "हवामान",
      "पाऊस",
    ],
  },
  {
    href: "/market",
    label: "Market",
    hi: "बाज़ार",
    mr: "बाजार",
    keywords: [
      "market",
      "bazaar",
      "crops",
      "बाज़ार",
      "बाजार",
      "फसलें",
      "पिके",
      "बझार",
    ],
  },
  {
    href: "/schemes",
    label: "Government Schemes",
    hi: "किसान योजनाएँ",
    mr: "शेतकरी योजना",
    keywords: [
      "scheme",
      "yojana",
      "pm kisan",
      "pm-kisan",
      "पीएम किसान",
      "pmfby",
      "योजना",
      "विमा",
      "बीमा",
    ],
  },
  {
    href: "/videos",
    label: "Video Hub",
    hi: "वीडियो",
    mr: "व्हिडिओ",
    keywords: ["video", "youtube", "वीडियो", "व्हिडिओ"],
  },
  {
    href: "/guide",
    label: "Farming Guides",
    hi: "खेती सीखें",
    mr: "शेती शिका",
    keywords: ["guide", "learn", "मार्गदर्शिका", "मार्गदर्शक", "शेती"],
  },
  {
    href: "/dashboard/listings",
    label: "My Listings",
    hi: "मेरी फसलें",
    mr: "माझी पिके",
    keywords: ["my listing", "मेरी फसलें", "माझी पिके"],
  },
  {
    href: "/dashboard/health-history",
    label: "Health History",
    hi: "पुरानी जाँच",
    mr: "मागील तपासणी",
    keywords: ["health history", "स्वास्थ्य इतिहास", "आरोग्य इतिहास"],
  },
  {
    href: "/account",
    label: "Account",
    hi: "खाता",
    mr: "खाते",
    keywords: ["account", "profile", "खाता", "खाते"],
  },
  {
    href: "/",
    label: "Home",
    hi: "होम",
    mr: "मुख्यपृष्ठ",
    keywords: ["home", "होम", "मुख्यपृष्ठ"],
  },
];

/**
 * Pure read-only navigation parser.
 * Never triggers listing publish, offer accept, deletion, or other mutations.
 */
export function parseVoiceNavCommand(
  transcript: string,
  locale: "en" | "hi" | "mr" = "en",
): VoiceNavMatch | null {
  const clean = transcript
    .normalize("NFC")
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")
    .trim();
  if (!clean) return null;

  for (const rule of VOICE_NAV_RULES) {
    if (
      rule.keywords.some((kw) =>
        (" " + clean + " ").includes(
          " " + kw.normalize("NFC").replaceAll("-", " ") + " ",
        ),
      )
    ) {
      const crop = rule.href === "/rates" ? detectCropSlug(clean) : null;
      return {
        href: crop ? `/rates?crop=${crop}` : rule.href,
        label: locale === "en" ? rule.label : rule[locale],
      };
    }
  }
  return null;
}

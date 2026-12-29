export interface VoiceNavMatch {
  href: string;
  label: string;
}

const VOICE_NAV_RULES: Array<{
  href: string;
  label: string;
  keywords: string[];
}> = [
  {
    href: "/assistant/doctor",
    label: "Crop Doctor",
    keywords: ["crop doctor", "photo check", "फोटो जांच", "क्रॉप डॉक्टर", "पिकाचा फोटो"],
  },
  {
    href: "/assistant",
    label: "Assistant",
    keywords: ["assistant", "chatbot", "ask ai", "सहायक", "मदत"],
  },
  {
    href: "/rates/calculator",
    label: "Selling Calculator",
    keywords: ["calculator", "profit", "कैलकुलेटर", "नफा", "मुनाफा"],
  },
  {
    href: "/rates",
    label: "Mandi Rates",
    keywords: [
      "mandi",
      "rate",
      "rates",
      "price",
      "bhav",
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
    keywords: ["demand", "buyer request", "buyer", "माँग", "मागणी", "खरेदीदार"],
  },
  {
    href: "/market/matches",
    label: "Smart Matches",
    keywords: ["match", "smart match", "मिलान", "जोड्या"],
  },
  {
    href: "/market/groups",
    label: "Selling Groups",
    keywords: ["group", "collective", "समूह", "गट", "सामूहिक"],
  },
  {
    href: "/market",
    label: "Market",
    keywords: ["market", "bazaar", "crops", "बाज़ार", "बाजार", "फसलें", "पिके", "बझार"],
  },
  {
    href: "/sell",
    label: "Sell Crop",
    keywords: ["sell", "bech", "बेच", "बेचना", "विकायचे", "विकायचा", "विका"],
  },
  {
    href: "/weather",
    label: "Weather",
    keywords: ["weather", "rain", "mausam", "मौसम", "हवामान", "पाऊस"],
  },
  {
    href: "/schemes",
    label: "Government Schemes",
    keywords: ["scheme", "yojana", "kisan", "pmfby", "योजना", "विमा", "बीमा"],
  },
  {
    href: "/videos",
    label: "Video Hub",
    keywords: ["video", "youtube", "वीडियो", "व्हिडिओ"],
  },
  {
    href: "/guide",
    label: "Farming Guides",
    keywords: ["guide", "learn", "मार्गदर्शिका", "मार्गदर्शक", "शेती"],
  },
  {
    href: "/dashboard/listings",
    label: "My Listings",
    keywords: ["my listing", "मेरी फसल", "माझी पिके"],
  },
  {
    href: "/dashboard/health-history",
    label: "Health History",
    keywords: ["health history", "स्वास्थ्य इतिहास", "आरोग्य इतिहास"],
  },
  {
    href: "/account",
    label: "Account",
    keywords: ["account", "profile", "खाता", "खाते"],
  },
  {
    href: "/",
    label: "Home",
    keywords: ["home", "होम", "मुख्यपृष्ठ"],
  },
];

/**
 * Pure read-only navigation parser.
 * Never triggers listing publish, offer accept, deletion, or other mutations.
 */
export function parseVoiceNavCommand(transcript: string): VoiceNavMatch | null {
  const clean = transcript.trim().toLowerCase();
  if (!clean) return null;

  for (const rule of VOICE_NAV_RULES) {
    if (rule.keywords.some((kw) => clean.includes(kw))) {
      return { href: rule.href, label: rule.label };
    }
  }
  return null;
}

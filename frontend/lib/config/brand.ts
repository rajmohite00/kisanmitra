export const BRAND = {
  name: "KisanMitra",
  tagline: "Direct crop trading and practical farming guidance for India.",
  description:
    "KisanMitra connects Indian farmers and buyers directly with transparent crop listings, reference mandi rates, weather advisories, curated guides, and multilingual AI support.",
  supportedLocales: ["en", "hi", "mr"] as const,
  defaultLocale: "en" as const,
  colors: {
    primary: "#245C39",
    primaryDark: "#1A442A",
    background: "#F8F5EC",
    surface: "#FFFFFF",
    text: "#182922",
    textMuted: "#4F6355",
    border: "#DCE3D8",
    accent: "#E9B44C",
    danger: "#B42318",
    info: "#2B6170",
  },
} as const;

export type SupportedLocale = (typeof BRAND.supportedLocales)[number];

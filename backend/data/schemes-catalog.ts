import type { SupportedLocale } from "@frontend/lib/config/brand";

export interface GovernmentScheme {
  slug: string;
  title: Record<SupportedLocale, string>;
  summary: Record<SupportedLocale, string>;
  eligibilityNote: Record<SupportedLocale, string>;
  officialUrl: string;
  lastChecked: string;
}

/**
 * Educational summaries ONLY with official portal links.
 * KisanMitra never collects Aadhaar, bank details, OTPs, or application fees.
 */
export const GOVERNMENT_SCHEMES: GovernmentScheme[] = [
  {
    slug: "pm-kisan",
    title: {
      en: "PM-KISAN",
      hi: "पीएम-किसान (PM-KISAN)",
      mr: "पीएम-किसान (PM-KISAN)",
    },
    summary: {
      en: "Income support scheme providing direct benefit transfers to eligible landholding farmer families as per official Government of India guidelines.",
      hi: "भारत सरकार के नियमों के अनुसार पात्र किसान परिवारों को प्रत्यक्ष आर्थिक सहायता देने वाली योजना।",
      mr: "भारत सरकारच्या नियमांनुसार पात्र शेतकरी कुटुंबांना थेट आर्थिक मदत देणारी योजना.",
    },
    eligibilityNote: {
      en: "Eligibility depends on official landholding and exclusion rules — verify directly on the official portal.",
      hi: "पात्रता आधिकारिक भूमि व अन्य नियमों पर निर्भर करती है — कृपया आधिकारिक पोर्टल पर जाँचें।",
      mr: "पात्रता अधिकृत जमीन व इतर नियमांवर अवलंबून असते — अधिकृत पोर्टलवर तपासा.",
    },
    officialUrl: "https://www.pmkisan.gov.in/",
    lastChecked: "2026-12-29",
  },
  {
    slug: "pmfby",
    title: {
      en: "PMFBY (Crop Insurance)",
      hi: "प्रधानमंत्री फसल बीमा योजना (PMFBY)",
      mr: "प्रधानमंत्री पीक विमा योजना (PMFBY)",
    },
    summary: {
      en: "Crop insurance framework supporting farmers against eligible natural crop losses according to notified state terms.",
      hi: "अधिसूचित राज्य नियमों के अंतर्गत प्राकृतिक आपदा से होने वाले फसल नुकसान से सुरक्षा देने वाली योजना।",
      mr: "अधिसूचित राज्य नियमांनुसार नैसर्गिक आपत्तीमुळे होणाऱ्या पीक नुकसानीसाठी विमा संरक्षण योजना.",
    },
    eligibilityNote: {
      en: "Coverage windows, notified crops, and premiums vary by district and season.",
      hi: "कवरेज समय, फसल सूची और प्रीमियम जिला व मौसम के अनुसार अलग होते हैं।",
      mr: "कव्हरेज कालावधी, पिके आणि हप्ता जिल्हा व हंगामानुसार बदलतो.",
    },
    officialUrl: "https://www.pmfby.gov.in/",
    lastChecked: "2026-12-29",
  },
  {
    slug: "soil-health-card",
    title: {
      en: "Soil Health Card",
      hi: "मृदा स्वास्थ्य कार्ड (Soil Health Card)",
      mr: "मृदा आरोग्य पत्रिका (Soil Health Card)",
    },
    summary: {
      en: "Helps farmers understand soil nutrient status and balanced crop nutrition recommendations from accredited labs.",
      hi: "मान्यता प्राप्त प्रयोगशालाओं से मिट्टी की पोषक तत्व स्थिति और संतुलित उर्वरक सुझाव जानने की सुविधा।",
      mr: "मान्यताप्राप्त प्रयोगशाळांमधून मातीतील पोषक तत्वांची स्थिती जाणून घेण्याची योजना.",
    },
    eligibilityNote: {
      en: "Check nearest testing lab and sample submission steps on the official portal or Krishi Vigyan Kendra.",
      hi: "नज़दीकी जाँच प्रयोगशाला और नमूना प्रक्रिया आधिकारिक पोर्टल या KVK से देखें।",
      mr: "जवळची तपासणी प्रयोगशाळा व प्रक्रिया अधिकृत पोर्टल किंवा कृषी विज्ञान केंद्रात तपासा.",
    },
    officialUrl: "https://soilhealth.dac.gov.in/",
    lastChecked: "2026-12-29",
  },
];

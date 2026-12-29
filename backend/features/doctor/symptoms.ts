import type { SupportedLocale } from "@frontend/lib/config/brand";

export type SymptomKey =
  | "yellow_leaves"
  | "spots_blight"
  | "wilting_droop"
  | "leaf_curl"
  | "holes_chewing";

export interface CropDoctorObservationResult {
  mode: "symptom_checklist_fallback" | "vision_ai";
  cropSlug: string;
  observedTraits: string[];
  possibleCauses: string[];
  uncertaintyNote: string;
  safeNextSteps: string[];
  guideHref: string;
}

const SYMPTOM_DETAILS: Record<
  SymptomKey,
  {
    label: Record<SupportedLocale, string>;
    causes: Record<SupportedLocale, string>;
    step: Record<SupportedLocale, string>;
  }
> = {
  yellow_leaves: {
    label: {
      en: "Yellowing leaves",
      hi: "पत्तियों का पीला पड़ना",
      mr: "पाने पिवळी पडणे",
    },
    causes: {
      en: "Could be waterlogging, nutrient imbalance, or root stress (uncertain without field check).",
      hi: "जलभराव, पोषक तत्वों की कमी या जड़ों पर तनाव हो सकता है (खेत जाँच के बिना अनिश्चित)।",
      mr: "पाणी साचणे, अन्नद्रव्यांची कमतरता किंवा मुळांवर ताण असू शकतो (प्रत्यक्ष पाहणीशिवाय अनिश्चित).",
    },
    step: {
      en: "Check soil moisture and field drainage first; consider a soil test or KVK review.",
      hi: "पहले मिट्टी की नमी और जल निकासी जाँचें; मिट्टी परीक्षण या KVK सलाह लें।",
      mr: "आधी जमिनीतील ओलावा व निचरा तपासा; माती परीक्षण किंवा KVK सल्ला घ्या.",
    },
  },
  spots_blight: {
    label: {
      en: "Brown or dark spots on leaves",
      hi: "पत्तियों पर भूरे या काले धब्बे",
      mr: "पानांवर तपकिरी किंवा काळे ठिपके",
    },
    causes: {
      en: "May indicate fungal/bacterial stress or high-humidity leaf damage (requires expert confirmation).",
      hi: "उच्च नमी में फफूंद/जीवाणु तनाव का संकेत हो सकता है (विशेषज्ञ पुष्टि आवश्यक)।",
      mr: "जास्त आर्द्रतेमुळे बुरशी/जिवाणू ताणाची शक्यता असू शकते (तज्ञ तपासणी आवश्यक).",
    },
    step: {
      en: "Avoid overhead watering late in the day and remove severely damaged lower leaves safely.",
      hi: "देर शाम ऊपर से सिंचाई से बचें और अधिक प्रभावित निचली पत्तियाँ सावधानी से हटाएँ।",
      mr: "संध्याकाळी वरून पाणी देणे टाळा आणि जास्त खराब खालची पाने काळजीपूर्वक काढा.",
    },
  },
  wilting_droop: {
    label: {
      en: "Wilting or drooping plants",
      hi: "पौधों का मुरझाना",
      mr: "झाडे कोमेजणे",
    },
    causes: {
      en: "Could be heat stress, uneven watering, or root-zone disturbance.",
      hi: "गर्मी का तनाव, असमान सिंचाई या जड़ क्षेत्र में परेशानी हो सकती है।",
      mr: "उष्णतेचा ताण, असमान पाणी किंवा मुळांशी संबंधित अडचण असू शकते.",
    },
    step: {
      en: "Inspect soil depth moisture in cool morning hours before changing irrigation.",
      hi: "सुबह ठंडे समय में मिट्टी की नमी जाँचें और उसके बाद ही सिंचाई बदलें।",
      mr: "सकाळी थंड वेळी जमिनीतील ओलावा तपासा आणि मगच पाण्यात बदल करा.",
    },
  },
  leaf_curl: {
    label: {
      en: "Curled or twisted leaves",
      hi: "मुड़ी हुई या सिकुड़ी पत्तियाँ",
      mr: "पाने वाकडी किंवा चुरगळलेली दिसणे",
    },
    causes: {
      en: "May be linked to sap-sucking pests, heat, or viral stress (cannot confirm from symptoms alone).",
      hi: "रस चूसने वाले कीट, गर्मी या विषाणु तनाव से जुड़ा हो सकता है (केवल लक्षणों से पुष्टि संभव नहीं)।",
      mr: "रस शोषणारे कीड, उष्णता किंवा विषाणू ताण असू शकतो (फक्त लक्षणांवरून खात्री देता येत नाही).",
    },
    step: {
      en: "Check the underside of leaves closely and take a clear sample/photo to your nearest KVK.",
      hi: "पत्तियों के निचले हिस्से को ध्यान से देखें और साफ नमूना नज़दीकी KVK को दिखाएँ।",
      mr: "पानांच्या खालच्या बाजूची पाहणी करा आणि नमुना जवळच्या KVK मध्ये दाखवा.",
    },
  },
  holes_chewing: {
    label: {
      en: "Holes or chewed leaf edges",
      hi: "पत्तियों में छेद या कटे किनारे",
      mr: "पानांवर छिद्रे किंवा कुरतडलेल्या कडा",
    },
    causes: {
      en: "Possible caterpillar or beetle feeding activity — check affected plants early morning.",
      hi: "इल्ली या भृंग जैसी कीट गतिविधि संभव है — सुबह के समय प्रभावित पौधों की जाँच करें।",
      mr: "अळी किंवा भुंग्यासारख्या किडींचा प्रादुर्भाव असू शकतो — सकाळी पाहणी करा.",
    },
    step: {
      en: "Keep field bunds weed-free and consult an agricultural officer before any treatment.",
      hi: "मेड़ें साफ रखें और किसी भी उपचार से पहले कृषि अधिकारी/KVK से परामर्श लें।",
      mr: "बांध स्वच्छ ठेवा आणि कोणत्याही उपचारापूर्वी कृषी अधिकाऱ्यांचा सल्ला घ्या.",
    },
  },
};

export const SYMPTOM_KEYS: SymptomKey[] = Object.keys(
  SYMPTOM_DETAILS,
) as SymptomKey[];

export function getSymptomLabel(key: SymptomKey, locale: SupportedLocale): string {
  return SYMPTOM_DETAILS[key].label[locale];
}

export function buildPreliminaryObservation(params: {
  cropSlug: string;
  symptoms: SymptomKey[];
  locale: SupportedLocale;
}): CropDoctorObservationResult {
  const { cropSlug, symptoms, locale } = params;
  const uncertaintyNote =
    locale === "hi"
      ? "यह केवल प्रारंभिक अवलोकन है — पुष्टि किया गया रोग निदान नहीं। लाइव विज़न AI मॉडल अभी कॉन्फ़िगर नहीं है।"
      : locale === "mr"
        ? "हे फक्त प्राथमिक निरीक्षण आहे — निश्चित निदान नाही. लाईव्ह व्हिजन AI मॉडेल अद्याप सेट नाही."
        : "These are preliminary observations only — NOT a confirmed diagnosis. No live vision AI model is configured yet, so KisanMitra did not claim to analyze the photo.";

  const observedTraits = symptoms.map((s) => SYMPTOM_DETAILS[s].label[locale]);
  const possibleCauses = symptoms.map((s) => SYMPTOM_DETAILS[s].causes[locale]);
  const safeNextSteps = symptoms.map((s) => SYMPTOM_DETAILS[s].step[locale]);

  if (safeNextSteps.length === 0) {
    safeNextSteps.push(
      locale === "hi"
        ? "स्पष्ट लक्षण चुनें या अपने स्थानीय कृषि विज्ञान केंद्र (KVK) से संपर्क करें।"
        : locale === "mr"
          ? "स्पष्ट लक्षणे निवडा किंवा स्थानिक कृषी विज्ञान केंद्राशी (KVK) संपर्क साधा."
          : "Select visible symptoms above or consult your local Krishi Vigyan Kendra (KVK).",
    );
  }

  return {
    mode: "symptom_checklist_fallback",
    cropSlug,
    observedTraits,
    possibleCauses,
    uncertaintyNote,
    safeNextSteps,
    guideHref: `/guide/${cropSlug}`,
  };
}

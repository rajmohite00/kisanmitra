import type { SupportedLocale } from "@frontend/lib/config/brand";

const STATE_MAP: Record<string, { hi: string; mr: string }> = {
  maharashtra: { hi: "महाराष्ट्र", mr: "महाराष्ट्र" },
  maharastra: { hi: "महाराष्ट्र", mr: "महाराष्ट्र" },
  "madhya pradesh": { hi: "मध्य प्रदेश", mr: "मध्य प्रदेश" },
  gujarat: { hi: "गुजरात", mr: "गुजरात" },
  rajasthan: { hi: "राजस्थान", mr: "राजस्थान" },
  punjab: { hi: "पंजाब", mr: "पंजाब" },
  haryana: { hi: "हरियाणा", mr: "हरियाणा" },
  "uttar pradesh": { hi: "उत्तर प्रदेश", mr: "उत्तर प्रदेश" },
  bihar: { hi: "बिहार", mr: "बिहार" },
  karnataka: { hi: "कर्नाटक", mr: "कर्नाटक" },
  telangana: { hi: "तेलंगाना", mr: "तेलंगणा" },
  "andhra pradesh": { hi: "आंध्र प्रदेश", mr: "आंध्र प्रदेश" },
  "tamil nadu": { hi: "तमिलनाडु", mr: "तामिळनाडू" },
  kerala: { hi: "केरल", mr: "केरळ" },
  "west bengal": { hi: "पश्चिम बंगाल", mr: "पश्चिम बंगाल" },
  odisha: { hi: "ओडिशा", mr: "ओडिशा" },
  delhi: { hi: "दिल्ली", mr: "दिल्ली" },
  "nct of delhi": { hi: "दिल्ली", mr: "दिल्ली" },
  jharkhand: { hi: "झारखंड", mr: "झारखंड" },
  chhattisgarh: { hi: "छत्तीसगढ़", mr: "छत्तीसगड" },
  uttarakhand: { hi: "उत्तराखंड", mr: "उत्तराखंड" },
  "himachal pradesh": { hi: "हिमाचल प्रदेश", mr: "हिमाचल प्रदेश" },
  assam: { hi: "असम", mr: "आसाम" },
  goa: { hi: "गोवा", mr: "गोवा" },
};

const PLACE_MAP: Record<string, { hi: string; mr: string }> = {
  mumbai: { hi: "मुंबई", mr: "मुंबई" },
  thane: { hi: "ठाणे", mr: "ठाणे" },
  nashik: { hi: "नासिक", mr: "नाशिक" },
  lasalgaon: { hi: "लासलगाँव", mr: "लासलगाव" },
  pimpalgaon: { hi: "पिंपलगाँव", mr: "पिंपळगाव" },
  pune: { hi: "पुणे", mr: "पुणे" },
  nagpur: { hi: "नागपुर", mr: "नागपूर" },
  jalgaon: { hi: "जलगाँव", mr: "जळगाव" },
  solapur: { hi: "सोलापुर", mr: "सोलापूर" },
  kolhapur: { hi: "कोल्हापुर", mr: "कोल्हापूर" },
  satara: { hi: "सतारा", mr: "सातारा" },
  sangli: { hi: "सांगली", mr: "सांगली" },
  ahmednagar: { hi: "अहिल्यानगर", mr: "अहिल्यानगर" },
  ahilyanagar: { hi: "अहिल्यानगर", mr: "अहिल्यानगर" },
  amravati: { hi: "अमरावती", mr: "अमरावती" },
  akola: { hi: "अकोला", mr: "अकोला" },
  aurangabad: { hi: "छत्रपति संभाजीनगर", mr: "छत्रपती संभाजीनगर" },
  "chhatrapati sambhajinagar": { hi: "छत्रपति संभाजीनगर", mr: "छत्रपती संभाजीनगर" },
  indore: { hi: "इंदौर", mr: "इंदूर" },
  bhopal: { hi: "भोपाल", mr: "भोपाळ" },
  jaipur: { hi: "जयपुर", mr: "जयपूर" },
  ahmedabad: { hi: "अहमदाबाद", mr: "अहमदाबाद" },
  surat: { hi: "सूरत", mr: "सूरत" },
  karnal: { hi: "करनाल", mr: "करनाल" },
  ludhiana: { hi: "लुधियाना", mr: "लुधियाना" },
  lucknow: { hi: "लखनऊ", mr: "लखनौ" },
  patna: { hi: "पटना", mr: "पाटणा" },
  hyderabad: { hi: "हैदराबाद", mr: "हैदराबाद" },
  bengaluru: { hi: "बेंगलुरु", mr: "बेंगळुरू" },
  chennai: { hi: "चेन्नई", mr: "चेन्नई" },
  kolkata: { hi: "कोलकाता", mr: "कोलकाता" },
  delhi: { hi: "दिल्ली", mr: "दिल्ली" },
  azadpur: { hi: "आज़ादपुर", mr: "आझादपूर" },
  prakasam: { hi: "प्रकाशम", mr: "प्रकाशम" },
  krishna: { hi: "कृष्णा", mr: "कृष्णा" },
  hanumangarh: { hi: "हनुमानगढ़", mr: "हनुमानगड" },
  baramati: { hi: "बारामती", mr: "बारामती" },
  karad: { hi: "कराड", mr: "कराड" },
  malegaon: { hi: "मालेगाँव", mr: "मालेगाव" },
  yeola: { hi: "येवला", mr: "येवला" },
  niphad: { hi: "निफाड", mr: "निफाड" },
  sinnar: { hi: "सिन्नर", mr: "सिन्नर" },
  sangamner: { hi: "संगमनेर", mr: "संगमनेर" },
  rahuri: { hi: "राहुरी", mr: "राहुरी" },
  shrirampur: { hi: "श्रीरामपुर", mr: "श्रीरामपूर" },
  jalna: { hi: "जालना", mr: "जालना" },
  latur: { hi: "लातूर", mr: "लातूर" },
  nanded: { hi: "नांदेड़", mr: "नांदेड" },
  dhule: { hi: "धुले", mr: "धुळे" },
  pandharpur: { hi: "पंढरपुर", mr: "पंढरपूर" },
};

const VARIETY_MAP: Record<string, { hi: string; mr: string }> = {
  other: { hi: "अन्य", mr: "इतर" },
  local: { hi: "स्थानीय", mr: "स्थानिक" },
  red: { hi: "लाल", mr: "लाल" },
  white: { hi: "सफेद", mr: "पांढरा" },
  hybrid: { hi: "हाइब्रिड", mr: "हायब्रिड" },
  desi: { hi: "देशी", mr: "देशी" },
  deshi: { hi: "देशी", mr: "देशी" },
  common: { hi: "सामान्य", mr: "साधारण" },
  medium: { hi: "मध्यम", mr: "मध्यम" },
  large: { hi: "बड़ा", mr: "मोठा" },
  small: { hi: "छोटा", mr: "लहान" },
  nasik: { hi: "नासिक", mr: "नाशिक" },
  nashik: { hi: "नासिक", mr: "नाशिक" },
  basmati: { hi: "बासमती", mr: "बासमती" },
  faq: { hi: "सामान्य", mr: "साधारण" },
  sona: { hi: "सोना", mr: "सोना" },
  pole: { hi: "पोल", mr: "पोल" },
  summer: { hi: "गर्मी", mr: "उन्हाळी" },
};

function titleCaseWords(input: string): string {
  return input
    .trim()
    .split(/\s+/)
    .map((word) =>
      word.length > 0 ? word[0]!.toUpperCase() + word.slice(1) : word,
    )
    .join(" ");
}

export function localizeState(name: string, locale: SupportedLocale): string {
  if (!name) return name;
  const clean = name.trim().toLowerCase();
  if (locale === "en") {
    if (clean === "maharastra" || clean === "maharashtra") return "Maharashtra";
    return titleCaseWords(name);
  }
  const hit = STATE_MAP[clean];
  return hit ? hit[locale] : titleCaseWords(name);
}

export function localizePlace(name: string, locale: SupportedLocale): string {
  if (!name) return name;
  if (locale === "en") {
    return titleCaseWords(name);
  }
  let out = name.trim();
  const key = out.toLowerCase();
  if (PLACE_MAP[key]) {
    out = PLACE_MAP[key]![locale];
  } else {
    for (const [k, val] of Object.entries(PLACE_MAP)) {
      if (key.startsWith(`${k} `) || key.startsWith(`${k}(`)) {
        out = out.replace(new RegExp(`^${k}`, "i"), val[locale]);
        break;
      }
    }
  }
  if (locale === "mr") {
    out = out.replace(/\bAPMC\b/gi, "बाजार समिती");
  } else if (locale === "hi") {
    out = out.replace(/\bAPMC\b/gi, "मंडी");
  }
  return out;
}

export function localizeVariety(name: string, locale: SupportedLocale): string {
  if (locale === "en" || !name) return name;
  const hit = VARIETY_MAP[name.trim().toLowerCase()];
  return hit ? hit[locale] : name;
}

import { DEMO_MANDI_OBSERVATIONS } from "@backend/data/demo-mandi";
import {
  validateMandiObservation,
  type MandiObservation,
} from "@backend/domain/mandi";

export interface MandiFeedResult {
  observations: MandiObservation[];
  source: "demo" | "agmarknet";
  fetchedAt: string;
}

const EXCLUDED_NON_CROP_TERMS = ["fish", "firewood", "timber", "poultry", "goat", "sheep"];

const COMMODITY_TRANSLATIONS: Array<{
  match: string[];
  slug: string;
  names: { en: string; hi: string; mr: string };
}> = [
  { match: ["onion"], slug: "onion", names: { en: "Onion", hi: "प्याज़", mr: "कांदा" } },
  { match: ["tomato"], slug: "tomato", names: { en: "Tomato", hi: "टमाटर", mr: "टोमॅटो" } },
  { match: ["potato"], slug: "potato", names: { en: "Potato", hi: "आलू", mr: "बटाटा" } },
  { match: ["wheat"], slug: "wheat", names: { en: "Wheat", hi: "गेहूँ", mr: "गहू" } },
  { match: ["soy"], slug: "soybean", names: { en: "Soybean", hi: "सोयाबीन", mr: "सोयाबीन" } },
  { match: ["cotton"], slug: "cotton", names: { en: "Cotton", hi: "कपास", mr: "कापूस" } },
  { match: ["paddy", "rice"], slug: "rice", names: { en: "Rice", hi: "धान / चावल", mr: "भात / तांदूळ" } },
  { match: ["sugarcane"], slug: "sugarcane", names: { en: "Sugarcane", hi: "गन्ना", mr: "ऊस" } },
  { match: ["pumpkin"], slug: "pumpkin", names: { en: "Pumpkin", hi: "कद्दू", mr: "भोपळा" } },
  { match: ["cabbage"], slug: "cabbage", names: { en: "Cabbage", hi: "पत्ता गोभी", mr: "कोबी" } },
  { match: ["cauliflower"], slug: "cauliflower", names: { en: "Cauliflower", hi: "फूल गोभी", mr: "फ्लॉवर" } },
  { match: ["carrot"], slug: "carrot", names: { en: "Carrot", hi: "गाजर", mr: "गाजर" } },
  { match: ["cucumb", "kheera"], slug: "cucumber", names: { en: "Cucumber", hi: "खीरा", mr: "काकडी" } },
  { match: ["bitter gourd"], slug: "bitter-gourd", names: { en: "Bitter gourd", hi: "करेला", mr: "कारले" } },
  { match: ["bhindi", "ladies finger"], slug: "okra", names: { en: "Okra (Bhindi)", hi: "भिंडी", mr: "भेंडी" } },
  { match: ["brinjal", "eggplant"], slug: "brinjal", names: { en: "Brinjal", hi: "बैंगन", mr: "वांगी" } },
  { match: ["green chilli", "green chili"], slug: "green-chilli", names: { en: "Green Chilli", hi: "हरी मिर्च", mr: "हिरवी मिरची" } },
  { match: ["green peas", "peas"], slug: "green-peas", names: { en: "Green Peas", hi: "हरी मटर", mr: "हिरवे वाटाणे" } },
  { match: ["ginger"], slug: "ginger", names: { en: "Ginger", hi: "अदरक", mr: "आले" } },
  { match: ["garlic"], slug: "garlic", names: { en: "Garlic", hi: "लहसुन", mr: "लसूण" } },
  { match: ["grapes"], slug: "grapes", names: { en: "Grapes", hi: "अंगूर", mr: "द्राक्षे" } },
  { match: ["banana"], slug: "banana", names: { en: "Banana", hi: "केला", mr: "केळी" } },
  { match: ["maize", "corn"], slug: "maize", names: { en: "Maize", hi: "मक्का", mr: "मका" } },
  { match: ["apple"], slug: "apple", names: { en: "Apple", hi: "सेब", mr: "सफरचंद" } },
  { match: ["lemon", "lime"], slug: "lemon", names: { en: "Lemon", hi: "नींबू", mr: "लिंबू" } },
  { match: ["spinach", "palak"], slug: "spinach", names: { en: "Spinach", hi: "पालक", mr: "पालक" } },
  { match: ["coriander"], slug: "coriander", names: { en: "Coriander", hi: "धनिया", mr: "कोथिंबीर" } },
  { match: ["cowpea"], slug: "cowpea", names: { en: "Cowpea", hi: "लोबिया", mr: "चवळी" } },
  { match: ["colacasia", "colocasia"], slug: "colocasia", names: { en: "Colocasia", hi: "अरबी", mr: "अळू" } },
  { match: ["snakeguard", "snake gourd"], slug: "snake-gourd", names: { en: "Snake gourd", hi: "चिचिंडा", mr: "पडवळ" } },
  { match: ["bottle gourd"], slug: "bottle-gourd", names: { en: "Bottle gourd", hi: "लौकी", mr: "दुधी भोपळा" } },
];

function normalizeArrivalDate(raw: string): string {
  const clean = raw.trim();
  const dmy = clean.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (dmy) {
    return `${dmy[3]}-${dmy[2]}-${dmy[1]}`;
  }
  return clean;
}

function mapCropNames(commodity: string): {
  slug: string;
  names: { en: string; hi: string; mr: string };
} {
  const lower = commodity.trim().toLowerCase();
  for (const entry of COMMODITY_TRANSLATIONS) {
    if (entry.match.some((m) => lower.includes(m))) {
      return { slug: entry.slug, names: entry.names };
    }
  }

  const slug = lower.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "other";
  return {
    slug,
    names: { en: commodity.trim(), hi: commodity.trim(), mr: commodity.trim() },
  };
}

function readField(rec: Record<string, unknown>, ...keys: string[]): string {
  for (const key of keys) {
    const val = rec[key];
    if (val !== undefined && val !== null && String(val).trim().length > 0) {
      return String(val).trim();
    }
  }
  return "";
}

export async function getMandiObservations(): Promise<MandiFeedResult> {
  const apiKey = process.env.MANDI_API_KEY?.trim();
  const resourceId =
    process.env.MANDI_RESOURCE_ID?.trim() ||
    "9ef84268-d588-465a-a308-a864a43d0070";

  if (!apiKey || !resourceId) {
    return {
      observations: DEMO_MANDI_OBSERVATIONS,
      source: "demo",
      fetchedAt: new Date().toISOString(),
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const baseUrl = `https://api.data.gov.in/resource/${encodeURIComponent(resourceId)}?api-key=${encodeURIComponent(apiKey)}&format=json`;
    const [allRes, mhRes] = await Promise.all([
      fetch(`${baseUrl}&limit=300`, {
        signal: controller.signal,
        next: { revalidate: 1800 },
      }),
      fetch(`${baseUrl}&filters%5Bstate%5D=Maharashtra&limit=200`, {
        signal: controller.signal,
        next: { revalidate: 1800 },
      }).catch(() => null),
    ]);

    if (!allRes.ok) {
      throw new Error(`HTTP ${allRes.status}`);
    }

    const allPayload = (await allRes.json()) as {
      records?: Array<Record<string, unknown>>;
    };
    const mhPayload =
      mhRes && mhRes.ok
        ? ((await mhRes.json()) as { records?: Array<Record<string, unknown>> })
        : { records: [] };

    const seenKeys = new Set<string>();
    const records: Array<Record<string, unknown>> = [];
    for (const rec of [...(mhPayload.records ?? []), ...(allPayload.records ?? [])]) {
      const k = [
        readField(rec, "commodity", "Commodity").toLowerCase(),
        readField(rec, "state", "State").toLowerCase(),
        readField(rec, "district", "District").toLowerCase(),
        readField(rec, "market", "Market").toLowerCase(),
        readField(rec, "variety", "Variety").toLowerCase(),
        readField(rec, "arrival_date", "Arrival_Date"),
      ].join("|");
      if (seenKeys.has(k)) continue;
      seenKeys.add(k);
      records.push(rec);
    }
    const parsed: MandiObservation[] = [];

    for (let i = 0; i < records.length; i++) {
      const rec = records[i]!;
      const commodity = readField(rec, "commodity", "Commodity");
      const lowerComm = commodity.toLowerCase();
      if (!commodity || EXCLUDED_NON_CROP_TERMS.some((t) => lowerComm.includes(t))) {
        continue;
      }

      const state = readField(rec, "state", "State");
      const district = readField(rec, "district", "District");
      const market = readField(rec, "market", "Market");
      const variety = readField(rec, "variety", "Variety") || "FAQ";
      const sourceDate = normalizeArrivalDate(
        readField(rec, "arrival_date", "Arrival_Date"),
      );
      const minPricePerQuintal = Number(readField(rec, "min_price", "Min_Price"));
      const maxPricePerQuintal = Number(readField(rec, "max_price", "Max_Price"));
      const modalPricePerQuintal = Number(
        readField(rec, "modal_price", "Modal_Price"),
      );

      if (!state || !market) continue;

      const valid = validateMandiObservation({
        minPricePerQuintal,
        maxPricePerQuintal,
        modalPricePerQuintal,
        sourceDate,
      });
      if (!valid.ok) continue;

      const mapped = mapCropNames(commodity);
      parsed.push({
        id: `agm-${mapped.slug}-${i}-${sourceDate}`,
        cropSlug: mapped.slug,
        cropNames: mapped.names,
        variety,
        state,
        district: district || state,
        market,
        sourceDate,
        minPricePerQuintal,
        maxPricePerQuintal,
        modalPricePerQuintal,
        isDemo: false,
        sourceLabel: "AGMARKNET / data.gov.in (Live)",
      });
    }

    if (parsed.length === 0) {
      throw new Error("No valid mandi records parsed");
    }

    return {
      observations: parsed,
      source: "agmarknet",
      fetchedAt: new Date().toISOString(),
    };
  } catch {
    return {
      observations: DEMO_MANDI_OBSERVATIONS,
      source: "demo",
      fetchedAt: new Date().toISOString(),
    };
  } finally {
    clearTimeout(timer);
  }
}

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

function normalizeArrivalDate(raw: string): string {
  const clean = raw.trim();
  // DD/MM/YYYY -> YYYY-MM-DD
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
  if (lower.includes("onion")) {
    return { slug: "onion", names: { en: "Onion", hi: "प्याज़", mr: "कांदा" } };
  }
  if (lower.includes("tomato")) {
    return { slug: "tomato", names: { en: "Tomato", hi: "टमाटर", mr: "टोमॅटो" } };
  }
  if (lower.includes("wheat")) {
    return { slug: "wheat", names: { en: "Wheat", hi: "गेहूँ", mr: "गहू" } };
  }
  if (lower.includes("soy")) {
    return { slug: "soybean", names: { en: "Soybean", hi: "सोयाबीन", mr: "सोयाबीन" } };
  }
  if (lower.includes("cotton")) {
    return { slug: "cotton", names: { en: "Cotton", hi: "कपास", mr: "कापूस" } };
  }
  if (lower.includes("paddy") || lower.includes("rice")) {
    return { slug: "rice", names: { en: "Rice", hi: "धान / चावल", mr: "भात / तांदूळ" } };
  }
  if (lower.includes("sugarcane")) {
    return { slug: "sugarcane", names: { en: "Sugarcane", hi: "गन्ना", mr: "ऊस" } };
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
    const url = `https://api.data.gov.in/resource/${encodeURIComponent(resourceId)}?api-key=${encodeURIComponent(apiKey)}&format=json&limit=100`;
    const response = await fetch(url, {
      signal: controller.signal,
      next: { revalidate: 1800 },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const payload = (await response.json()) as {
      records?: Array<Record<string, unknown>>;
    };
    const records = payload.records ?? [];
    const parsed: MandiObservation[] = [];

    for (let i = 0; i < records.length; i++) {
      const rec = records[i]!;
      const commodity = readField(rec, "commodity", "Commodity");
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

      if (!commodity || !state || !market) continue;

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

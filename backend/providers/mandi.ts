import { DEMO_MANDI_OBSERVATIONS } from "@backend/data/demo-mandi";
import type { MandiObservation } from "@backend/domain/mandi";

export interface MandiFeedResult {
  observations: MandiObservation[];
  source: "demo" | "agmarknet";
  fetchedAt: string;
}

export async function getMandiObservations(): Promise<MandiFeedResult> {
  const apiKey = process.env.MANDI_API_KEY?.trim();
  const resourceId = process.env.MANDI_RESOURCE_ID?.trim();

  // When no government API credentials are provided, return clearly labelled DEMO data.
  if (!apiKey || !resourceId) {
    return {
      observations: DEMO_MANDI_OBSERVATIONS,
      source: "demo",
      fetchedAt: new Date().toISOString(),
    };
  }

  // Optional live data.gov.in fetch (fails gracefully to labelled demo fallback).
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const url = `https://api.data.gov.in/resource/${encodeURIComponent(resourceId)}?api-key=${encodeURIComponent(apiKey)}&format=json&limit=50`;
    const response = await fetch(url, {
      signal: controller.signal,
      next: { revalidate: 3600 },
    });
    clearTimeout(timer);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const payload = (await response.json()) as {
      records?: Array<Record<string, string>>;
    };
    if (!payload.records || payload.records.length === 0) {
      throw new Error("Empty mandi payload");
    }

    // Keep fallback clearly documented until live schema mapping is verified with owner's key.
    return {
      observations: DEMO_MANDI_OBSERVATIONS,
      source: "demo",
      fetchedAt: new Date().toISOString(),
    };
  } catch {
    return {
      observations: DEMO_MANDI_OBSERVATIONS,
      source: "demo",
      fetchedAt: new Date().toISOString(),
    };
  }
}

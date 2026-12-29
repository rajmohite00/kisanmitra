import type { MandiObservation } from "@backend/domain/mandi";

const SOURCE = "DEMO Fixture (Illustrative — NOT live AGMARKNET)";

/**
 * Clearly labelled DEMO mandi observations with realistic date gaps.
 * Never display these as live market prices.
 */
export const DEMO_MANDI_OBSERVATIONS: MandiObservation[] = [
  // Onion — Lasalgaon (Nashik, MH)
  { id: "dm-on-1", cropSlug: "onion", cropNames: { en: "Onion", hi: "प्याज़", mr: "कांदा" }, variety: "Red", state: "Maharashtra", district: "Nashik", market: "Lasalgaon", sourceDate: "2026-12-16", minPricePerQuintal: 1850, maxPricePerQuintal: 2650, modalPricePerQuintal: 2300, isDemo: true, sourceLabel: SOURCE },
  { id: "dm-on-2", cropSlug: "onion", cropNames: { en: "Onion", hi: "प्याज़", mr: "कांदा" }, variety: "Red", state: "Maharashtra", district: "Nashik", market: "Lasalgaon", sourceDate: "2026-12-18", minPricePerQuintal: 1900, maxPricePerQuintal: 2700, modalPricePerQuintal: 2350, isDemo: true, sourceLabel: SOURCE },
  { id: "dm-on-3", cropSlug: "onion", cropNames: { en: "Onion", hi: "प्याज़", mr: "कांदा" }, variety: "Red", state: "Maharashtra", district: "Nashik", market: "Lasalgaon", sourceDate: "2026-12-20", minPricePerQuintal: 2000, maxPricePerQuintal: 2750, modalPricePerQuintal: 2420, isDemo: true, sourceLabel: SOURCE },
  { id: "dm-on-4", cropSlug: "onion", cropNames: { en: "Onion", hi: "प्याज़", mr: "कांदा" }, variety: "Red", state: "Maharashtra", district: "Nashik", market: "Lasalgaon", sourceDate: "2026-12-22", minPricePerQuintal: 2050, maxPricePerQuintal: 2800, modalPricePerQuintal: 2480, isDemo: true, sourceLabel: SOURCE },
  { id: "dm-on-5", cropSlug: "onion", cropNames: { en: "Onion", hi: "प्याज़", mr: "कांदा" }, variety: "Red", state: "Maharashtra", district: "Nashik", market: "Lasalgaon", sourceDate: "2026-12-24", minPricePerQuintal: 2100, maxPricePerQuintal: 2900, modalPricePerQuintal: 2560, isDemo: true, sourceLabel: SOURCE },
  { id: "dm-on-6", cropSlug: "onion", cropNames: { en: "Onion", hi: "प्याज़", mr: "कांदा" }, variety: "Red", state: "Maharashtra", district: "Nashik", market: "Lasalgaon", sourceDate: "2026-12-26", minPricePerQuintal: 2050, maxPricePerQuintal: 2850, modalPricePerQuintal: 2520, isDemo: true, sourceLabel: SOURCE },
  { id: "dm-on-7", cropSlug: "onion", cropNames: { en: "Onion", hi: "प्याज़", mr: "कांदा" }, variety: "Red", state: "Maharashtra", district: "Nashik", market: "Lasalgaon", sourceDate: "2026-12-28", minPricePerQuintal: 2150, maxPricePerQuintal: 2950, modalPricePerQuintal: 2600, isDemo: true, sourceLabel: SOURCE },

  // Soybean — Indore (MP)
  { id: "dm-sy-1", cropSlug: "soybean", cropNames: { en: "Soybean", hi: "सोयाबीन", mr: "सोयाबीन" }, variety: "Yellow", state: "Madhya Pradesh", district: "Indore", market: "Indore Mandi", sourceDate: "2026-12-17", minPricePerQuintal: 3950, maxPricePerQuintal: 4550, modalPricePerQuintal: 4280, isDemo: true, sourceLabel: SOURCE },
  { id: "dm-sy-2", cropSlug: "soybean", cropNames: { en: "Soybean", hi: "सोयाबीन", mr: "सोयाबीन" }, variety: "Yellow", state: "Madhya Pradesh", district: "Indore", market: "Indore Mandi", sourceDate: "2026-12-21", minPricePerQuintal: 4000, maxPricePerQuintal: 4600, modalPricePerQuintal: 4320, isDemo: true, sourceLabel: SOURCE },
  { id: "dm-sy-3", cropSlug: "soybean", cropNames: { en: "Soybean", hi: "सोयाबीन", mr: "सोयाबीन" }, variety: "Yellow", state: "Madhya Pradesh", district: "Indore", market: "Indore Mandi", sourceDate: "2026-12-24", minPricePerQuintal: 4050, maxPricePerQuintal: 4650, modalPricePerQuintal: 4390, isDemo: true, sourceLabel: SOURCE },
  { id: "dm-sy-4", cropSlug: "soybean", cropNames: { en: "Soybean", hi: "सोयाबीन", mr: "सोयाबीन" }, variety: "Yellow", state: "Madhya Pradesh", district: "Indore", market: "Indore Mandi", sourceDate: "2026-12-27", minPricePerQuintal: 4100, maxPricePerQuintal: 4700, modalPricePerQuintal: 4410, isDemo: true, sourceLabel: SOURCE },

  // Wheat — Karnal (HR)
  { id: "dm-wh-1", cropSlug: "wheat", cropNames: { en: "Wheat", hi: "गेहूँ", mr: "गहू" }, variety: "HD-2967", state: "Haryana", district: "Karnal", market: "Karnal Anaj Mandi", sourceDate: "2026-12-18", minPricePerQuintal: 2500, maxPricePerQuintal: 2850, modalPricePerQuintal: 2680, isDemo: true, sourceLabel: SOURCE },
  { id: "dm-wh-2", cropSlug: "wheat", cropNames: { en: "Wheat", hi: "गेहूँ", mr: "गहू" }, variety: "HD-2967", state: "Haryana", district: "Karnal", market: "Karnal Anaj Mandi", sourceDate: "2026-12-22", minPricePerQuintal: 2520, maxPricePerQuintal: 2880, modalPricePerQuintal: 2710, isDemo: true, sourceLabel: SOURCE },
  { id: "dm-wh-3", cropSlug: "wheat", cropNames: { en: "Wheat", hi: "गेहूँ", mr: "गहू" }, variety: "HD-2967", state: "Haryana", district: "Karnal", market: "Karnal Anaj Mandi", sourceDate: "2026-12-26", minPricePerQuintal: 2550, maxPricePerQuintal: 2900, modalPricePerQuintal: 2740, isDemo: true, sourceLabel: SOURCE },

  // Tomato — Pune (MH)
  { id: "dm-tm-1", cropSlug: "tomato", cropNames: { en: "Tomato", hi: "टमाटर", mr: "टोमॅटो" }, variety: "Hybrid", state: "Maharashtra", district: "Pune", market: "Pune Gultekdi", sourceDate: "2026-12-19", minPricePerQuintal: 2200, maxPricePerQuintal: 3400, modalPricePerQuintal: 2850, isDemo: true, sourceLabel: SOURCE },
  { id: "dm-tm-2", cropSlug: "tomato", cropNames: { en: "Tomato", hi: "टमाटर", mr: "टोमॅटो" }, variety: "Hybrid", state: "Maharashtra", district: "Pune", market: "Pune Gultekdi", sourceDate: "2026-12-23", minPricePerQuintal: 2400, maxPricePerQuintal: 3600, modalPricePerQuintal: 3050, isDemo: true, sourceLabel: SOURCE },
  { id: "dm-tm-3", cropSlug: "tomato", cropNames: { en: "Tomato", hi: "टमाटर", mr: "टोमॅटो" }, variety: "Hybrid", state: "Maharashtra", district: "Pune", market: "Pune Gultekdi", sourceDate: "2026-12-27", minPricePerQuintal: 2500, maxPricePerQuintal: 3750, modalPricePerQuintal: 3180, isDemo: true, sourceLabel: SOURCE },
];

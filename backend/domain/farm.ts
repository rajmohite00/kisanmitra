import type { CropGuide } from "@backend/data/guides-catalog";
import { mandiHistory, mandiSeriesKey, type MandiObservation } from "./mandi";
import type { SupportedLocale } from "@frontend/lib/config/brand";

export function stagesFor(guide: CropGuide, locale: SupportedLocale) {
  return guide.stages.map((stage) => ({
    id: stage.id,
    title: stage.title[locale],
    tasks: stage.checklist[locale].map((label, i) => ({
      id: stage.id + "-" + i,
      label,
    })),
  }));
}

export function indiaDay(now: Date) {
  return new Date(now.getTime() + 330 * 60000).toISOString().slice(0, 10);
}

export function readChecks(raw: unknown): Record<string, boolean> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  return Object.fromEntries(
    Object.entries(raw).filter(
      ([key, v]) => /^[a-z]+-\d+$/.test(key) && v === true,
    ),
  );
}

// A saved market is an exact series, including variety and the demo/live distinction.
export function homePrices(
  rows: MandiObservation[],
  pinned: string[],
  district: string,
) {
  const keys = [...new Set(rows.map(mandiSeriesKey))];
  const options = keys
    .flatMap((key) => {
      const history = mandiHistory(rows, key, 30);
      const now = history.at(-1);
      if (!now) return [];
      const previous = history.at(-2);
      return [{ key, now, previous }];
    })
    .sort(
      (a, b) =>
        Number(pinned.includes(b.key)) - Number(pinned.includes(a.key)) ||
        Number(b.now.district.toLowerCase() === district.toLowerCase()) -
          Number(a.now.district.toLowerCase() === district.toLowerCase()) ||
        b.now.sourceDate.localeCompare(a.now.sourceDate),
    );
  const selected: typeof options = [];
  for (const item of options) {
    if (
      pinned.includes(item.key) ||
      !selected.some((s) => s.now.cropSlug === item.now.cropSlug)
    )
      selected.push(item);
    if (selected.length === 4) break;
  }
  return selected;
}

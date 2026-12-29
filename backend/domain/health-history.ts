import type { SymptomKey } from "@backend/features/doctor/symptoms";

export interface CropHealthLogEntry {
  id: string;
  cropSlug: string;
  symptoms: SymptomKey[];
  notes: string;
  createdAt: string;
  sourceMode: "symptom_checklist" | "vision_ai";
}

export const HEALTH_HISTORY_STORAGE_KEY = "kisanmitra_crop_health_history_v1";

export function createHealthLogEntry(params: {
  cropSlug: string;
  symptoms: SymptomKey[];
  notes?: string;
}): CropHealthLogEntry {
  return {
    id: `hl-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    cropSlug: params.cropSlug.trim() || "onion",
    symptoms: [...params.symptoms],
    notes: (params.notes ?? "").trim().slice(0, 800),
    createdAt: new Date().toISOString(),
    sourceMode: "symptom_checklist",
  };
}

export function sortHealthLogsNewestFirst(
  entries: CropHealthLogEntry[],
): CropHealthLogEntry[] {
  return [...entries].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

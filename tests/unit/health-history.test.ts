import { describe, expect, it } from "vitest";
import {
  createHealthLogEntry,
  sortHealthLogsNewestFirst,
} from "@backend/domain/health-history";

describe("Crop health history domain", () => {
  it("creates structured health log entries with clamped notes", () => {
    const entry = createHealthLogEntry({
      cropSlug: "onion",
      symptoms: ["yellow_leaves", "spots_blight"],
      notes: "a".repeat(950),
    });

    expect(entry.id.startsWith("hl-")).toBe(true);
    expect(entry.notes.length).toBe(800);
    expect(entry.sourceMode).toBe("symptom_checklist");
  });

  it("sorts entries newest first", () => {
    const older = {
      ...createHealthLogEntry({ cropSlug: "wheat", symptoms: ["leaf_curl"] }),
      createdAt: "2026-12-01T10:00:00Z",
    };
    const newer = {
      ...createHealthLogEntry({ cropSlug: "onion", symptoms: ["wilting_droop"] }),
      createdAt: "2026-12-29T10:00:00Z",
    };
    const sorted = sortHealthLogsNewestFirst([older, newer]);
    expect(sorted[0]!.cropSlug).toBe("onion");
    expect(sorted[1]!.cropSlug).toBe("wheat");
  });
});

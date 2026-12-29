import { describe, expect, it } from "vitest";
import {
  findDistrictBySlug,
  generateWeatherAdvisories,
} from "@backend/domain/weather";

describe("Weather domain and advisories", () => {
  it("finds supported agricultural districts case-insensitively", () => {
    expect(findDistrictBySlug("Nashik")?.state).toBe("Maharashtra");
    expect(findDistrictBySlug("unknown")).toBeUndefined();
  });

  it("generates rain protection advisory on high precipitation probability", () => {
    const keys = generateWeatherAdvisories({
      temperatureC: 28,
      windKmh: 10,
      precipitationProbPct: 75,
      daily: [],
    });
    expect(keys).toContain("rain_protect_harvest");
  });

  it("generates heat and wind advisories without prescribing chemicals", () => {
    const keys = generateWeatherAdvisories({
      temperatureC: 39,
      windKmh: 30,
      precipitationProbPct: 10,
      daily: [],
    });
    expect(keys).toContain("high_wind_caution");
    expect(keys).toContain("high_heat_hydration");
  });

  it("returns clear field window advisory in mild weather", () => {
    const keys = generateWeatherAdvisories({
      temperatureC: 27,
      windKmh: 8,
      precipitationProbPct: 5,
      daily: [{ date: "2026-12-30", tempMinC: 15, tempMaxC: 28, precipitationProbPct: 10 }],
    });
    expect(keys).toEqual(["good_field_window"]);
  });
});

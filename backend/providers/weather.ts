import type { WeatherForecast } from "@backend/domain/weather";

interface OpenMeteoPayload {
  current?: {
    temperature_2m?: number;
    relative_humidity_2m?: number;
    wind_speed_10m?: number;
    precipitation_probability?: number;
  };
  daily?: {
    time?: string[];
    temperature_2m_min?: number[];
    temperature_2m_max?: number[];
    precipitation_probability_max?: number[];
  };
}

export type WeatherProviderResult =
  | { ok: true; data: WeatherForecast }
  | { ok: false; code: "WEATHER_UNAVAILABLE"; message: string };

export async function fetchOpenMeteoForecast(params: {
  latitude: number;
  longitude: number;
  locationName: string;
  stateName: string | null;
}): Promise<WeatherProviderResult> {
  const url =
    `https://api.open-meteo.com/v1/forecast` +
    `?latitude=${encodeURIComponent(params.latitude.toFixed(4))}` +
    `&longitude=${encodeURIComponent(params.longitude.toFixed(4))}` +
    `&current=temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation_probability` +
    `&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max` +
    `&timezone=Asia%2FKolkata&forecast_days=7`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6000);

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      next: { revalidate: 1800 },
    });
    if (!res.ok) {
      return {
        ok: false,
        code: "WEATHER_UNAVAILABLE",
        message: "Live weather service returned an unexpected response.",
      };
    }

    const json = (await res.json()) as OpenMeteoPayload;
    const current = json.current;
    const daily = json.daily;

    if (
      !current ||
      typeof current.temperature_2m !== "number" ||
      typeof current.relative_humidity_2m !== "number" ||
      typeof current.wind_speed_10m !== "number"
    ) {
      return {
        ok: false,
        code: "WEATHER_UNAVAILABLE",
        message: "Weather response was incomplete.",
      };
    }

    const times = daily?.time ?? [];
    const mins = daily?.temperature_2m_min ?? [];
    const maxs = daily?.temperature_2m_max ?? [];
    const probs = daily?.precipitation_probability_max ?? [];

    if (!times.length || times.slice(0, 7).some((_, i) =>
      !Number.isFinite(mins[i]) || !Number.isFinite(maxs[i]) || !Number.isFinite(probs[i])
    )) {
      return { ok: false, code: "WEATHER_UNAVAILABLE", message: "Incomplete daily forecast." };
    }

    const forecastDays = times.slice(0, 7).map((date, idx) => ({
      date,
      tempMinC: Math.round(mins[idx]!),
      tempMaxC: Math.round(maxs[idx]!),
      precipitationProbPct: Math.round(probs[idx]!),
    }));

    return {
      ok: true,
      data: {
        locationName: params.locationName,
        stateName: params.stateName,
        temperatureC: Math.round(current.temperature_2m),
        humidityPct: Math.round(current.relative_humidity_2m),
        windKmh: Math.round(current.wind_speed_10m),
        precipitationProbPct: Math.round(
          current.precipitation_probability ?? forecastDays[0]!.precipitationProbPct,
        ),
        fetchedAt: new Date().toISOString(),
        daily: forecastDays,
        source: "open-meteo",
      },
    };
  } catch {
    return {
      ok: false,
      code: "WEATHER_UNAVAILABLE",
      message: "Could not reach Open-Meteo right now. Please try again shortly.",
    };
  } finally {
    clearTimeout(timeout);
  }
}

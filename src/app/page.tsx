import {
  HomeView,
  type HomeWeatherSummary,
} from "@frontend/components/home/home-view";
import { getPublicListings } from "@backend/features/marketplace/repository";
import { fetchOpenMeteoForecast } from "@backend/providers/weather";

export const dynamic = "force-dynamic";

async function loadHomeWeather(): Promise<HomeWeatherSummary | null> {
  try {
    const res = await fetchOpenMeteoForecast({
      latitude: 19.9975,
      longitude: 73.7898,
      locationName: "Nashik",
      stateName: "Maharashtra",
    });
    if (!res.ok) return null;
    return {
      district: res.data.locationName,
      temperatureC: res.data.temperatureC,
      rainChance: res.data.precipitationProbPct,
      humidity: res.data.humidityPct,
    };
  } catch {
    return null;
  }
}

export default async function HomePage() {
  const [result, weather] = await Promise.all([
    getPublicListings({ pageSize: 3, sort: "newest" }),
    loadHomeWeather(),
  ]);

  return (
    <HomeView
      listings={result.items}
      source={result.source}
      weather={weather}
    />
  );
}

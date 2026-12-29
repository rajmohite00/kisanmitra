import {
  HomeView,
  type HomeWeatherSummary,
} from "@frontend/components/home/home-view";
import { getPublicListings } from "@backend/features/marketplace/repository";
import { fetchOpenMeteoForecast } from "@backend/providers/weather";

export const dynamic = "force-dynamic";

async function loadHomeWeather(): Promise<HomeWeatherSummary | null> {
  try {
    const res = await fetchOpenMeteoForecast(19.9975, 73.7898);
    if (!res.ok) return null;
    const todayRain = res.data.daily[0]?.rainChancePercent ?? 0;
    return {
      district: "Nashik",
      temperatureC: res.data.current.temperatureC,
      rainChance: todayRain,
      humidity: res.data.current.humidityPercent,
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

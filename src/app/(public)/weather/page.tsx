import { INDIAN_DISTRICTS } from "@backend/domain/weather";
import { fetchOpenMeteoForecast } from "@backend/providers/weather";
import { WeatherDashboard } from "@frontend/features/weather/components/weather-dashboard";

export default async function WeatherPage() {
  const defaultDistrict = INDIAN_DISTRICTS[0]!;
  const result = await fetchOpenMeteoForecast({
    latitude: defaultDistrict.latitude,
    longitude: defaultDistrict.longitude,
    locationName: defaultDistrict.name,
    stateName: defaultDistrict.state,
  });

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <WeatherDashboard
        initialForecast={result.ok ? result.data : null}
        initialError={result.ok ? null : result.message}
      />
    </div>
  );
}

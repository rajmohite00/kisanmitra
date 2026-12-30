import { WeatherDashboard } from "@frontend/features/weather/components/weather-dashboard";

export default function WeatherPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <WeatherDashboard />
    </div>
  );
}

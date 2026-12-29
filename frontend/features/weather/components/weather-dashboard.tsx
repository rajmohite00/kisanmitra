"use client";

import { useState } from "react";
import {
  CloudRain,
  Droplets,
  LocateFixed,
  ShieldCheck,
  Thermometer,
  Wind,
} from "lucide-react";
import { Button } from "@frontend/components/ui/button";
import { Card, CardDescription, CardTitle } from "@frontend/components/ui/card";
import { ErrorState, LoadingSkeleton } from "@frontend/components/ui/states";
import { useI18n } from "@frontend/i18n/provider";
import {
  findClosestDistrict,
  generateWeatherAdvisories,
  INDIAN_DISTRICTS,
  type WeatherAdvisoryKey,
  type WeatherForecast,
} from "@backend/domain/weather";

export function WeatherDashboard({
  initialForecast,
  initialError,
}: {
  initialForecast: WeatherForecast | null;
  initialError: string | null;
}) {
  const { dict } = useI18n();
  const [districtSlug, setDistrictSlug] = useState("nashik");
  const [detectedLabel, setDetectedLabel] = useState<string | null>(null);
  const [forecast, setForecast] = useState<WeatherForecast | null>(initialForecast);
  const [errorMessage, setErrorMessage] = useState<string | null>(initialError);
  const [geoMessage, setGeoMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const advisoryText: Record<WeatherAdvisoryKey, string> = {
    rain_protect_harvest: dict.weather.advisory_rain_protect_harvest,
    high_wind_caution: dict.weather.advisory_high_wind_caution,
    high_heat_hydration: dict.weather.advisory_high_heat_hydration,
    good_field_window: dict.weather.advisory_good_field_window,
  };

  async function loadWeather(query: string, locationOverride?: string) {
    setLoading(true);
    setErrorMessage(null);
    try {
      const res = await fetch(`/api/weather?${query}`);
      const json = (await res.json()) as
        | { ok: true; data: WeatherForecast }
        | { ok: false; message: string };
      if (!res.ok || !json.ok) {
        setForecast(null);
        setErrorMessage(json.ok ? dict.weather.unavailableTitle : json.message);
      } else {
        setForecast(
          locationOverride
            ? { ...json.data, locationName: locationOverride }
            : json.data,
        );
      }
    } catch {
      setForecast(null);
      setErrorMessage(dict.weather.unavailableTitle);
    } finally {
      setLoading(false);
    }
  }

  function handleDistrictChange(slug: string) {
    setDistrictSlug(slug);
    setDetectedLabel(null);
    setGeoMessage(null);
    if (slug === "current") return;
    void loadWeather(`district=${encodeURIComponent(slug)}`);
  }

  async function resolvePlaceName(lat: number, lon: number): Promise<string | null> {
    try {
      const res = await fetch(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}&localityLanguage=en`,
      );
      if (!res.ok) return null;
      const json = (await res.json()) as {
        city?: string;
        locality?: string;
        principalSubdivision?: string;
      };
      const place = json.city || json.locality;
      if (!place) return null;
      return json.principalSubdivision
        ? `${place}, ${json.principalSubdivision}`
        : place;
    } catch {
      return null;
    }
  }

  function handleGeolocate() {
    setGeoMessage(null);
    if (!("geolocation" in navigator)) {
      setGeoMessage(dict.weather.locationDenied);
      return;
    }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        const closest = findClosestDistrict(latitude, longitude);
        const exactName = await resolvePlaceName(latitude, longitude);
        if (exactName) {
          setDetectedLabel(exactName);
          setDistrictSlug("current");
          void loadWeather(
            `lat=${latitude.toFixed(3)}&lon=${longitude.toFixed(3)}`,
            exactName,
          );
        } else {
          setDetectedLabel(null);
          setDistrictSlug(closest.slug);
          void loadWeather(
            `lat=${latitude.toFixed(3)}&lon=${longitude.toFixed(3)}`,
            closest.name,
          );
        }
      },
      () => {
        setLoading(false);
        setGeoMessage(dict.weather.locationDenied);
      },
      { timeout: 8000 },
    );
  }

  const advisories = forecast ? generateWeatherAdvisories(forecast) : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {dict.weather.title}
        </h1>
        <p className="mt-1.5 text-base text-muted">{dict.weather.subtitle}</p>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 sm:flex-row sm:items-center">
        <label htmlFor="weather-district" className="text-sm font-medium text-foreground">
          {dict.weather.districtLabel}
        </label>
        <select
          id="weather-district"
          value={districtSlug}
          onChange={(e) => handleDistrictChange(e.target.value)}
          className="min-h-[44px] w-full rounded-xl border border-border bg-background px-4 py-2 text-sm font-medium text-foreground sm:w-auto sm:min-w-[220px]"
        >
          {detectedLabel ? (
            <option value="current">📍 {detectedLabel}</option>
          ) : null}
          {INDIAN_DISTRICTS.map((d) => (
            <option key={d.slug} value={d.slug}>
              {d.name}, {d.state}
            </option>
          ))}
        </select>

        <Button
          variant="secondary"
          size="md"
          onClick={handleGeolocate}
          disabled={loading}
          className="w-full sm:w-auto"
        >
          <LocateFixed className="h-4 w-4" aria-hidden="true" />
          {dict.weather.useLocation}
        </Button>

        {geoMessage ? <p className="w-full text-sm text-danger">{geoMessage}</p> : null}
      </div>

      {loading ? (
        <LoadingSkeleton label={dict.common.loading} lines={4} />
      ) : errorMessage || !forecast ? (
        <ErrorState
          title={dict.weather.unavailableTitle}
          description={errorMessage ?? undefined}
          retryLabel={dict.common.retry}
          onRetry={() => void loadWeather(`district=${encodeURIComponent(districtSlug)}`)}
        />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            <Card className="p-4 sm:p-6">
              <Thermometer className="h-5 w-5 text-primary" aria-hidden="true" />
              <p className="mt-2 text-xs text-muted">{dict.weather.tempLabel}</p>
              <p className="text-2xl font-bold text-foreground sm:text-3xl">
                {forecast.temperatureC}°C
              </p>
            </Card>
            <Card className="p-4 sm:p-6">
              <CloudRain className="h-5 w-5 text-info" aria-hidden="true" />
              <p className="mt-2 text-xs text-muted">{dict.weather.rainChanceLabel}</p>
              <p className="text-2xl font-bold text-foreground sm:text-3xl">
                {forecast.precipitationProbPct}%
              </p>
            </Card>
            <Card className="p-4 sm:p-6">
              <Droplets className="h-5 w-5 text-info" aria-hidden="true" />
              <p className="mt-2 text-xs text-muted">{dict.weather.humidityLabel}</p>
              <p className="text-2xl font-bold text-foreground sm:text-3xl">
                {forecast.humidityPct}%
              </p>
            </Card>
            <Card className="p-4 sm:p-6">
              <Wind className="h-5 w-5 text-muted" aria-hidden="true" />
              <p className="mt-2 text-xs text-muted">{dict.weather.windLabel}</p>
              <p className="text-2xl font-bold text-foreground sm:text-3xl">
                {forecast.windKmh} km/h
              </p>
            </Card>
          </div>

          <Card className="border-primary/25 bg-primary/5">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
              <div className="space-y-1.5">
                <CardTitle className="text-lg">
                  {dict.weather.advisoriesHeading} ({forecast.locationName})
                </CardTitle>
                {advisories.map((key) => (
                  <CardDescription key={key} className="text-foreground/90">
                    {advisoryText[key]}
                  </CardDescription>
                ))}
              </div>
            </div>
          </Card>

          <Card>
            <CardTitle className="mb-4">{dict.weather.forecastHeading}</CardTitle>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
              {forecast.daily.map((day) => (
                <div
                  key={day.date}
                  className="rounded-xl border border-border bg-background p-3 text-center"
                >
                  <p className="text-xs font-medium text-muted">{day.date.slice(5)}</p>
                  <p className="mt-1 text-sm font-bold text-foreground sm:text-base">
                    {day.tempMaxC}° / {day.tempMinC}°
                  </p>
                  <p className="mt-1 text-xs font-medium text-info">
                    {day.precipitationProbPct}%
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </>
      )}

      <p className="text-xs text-muted">{dict.weather.attribution}</p>
    </div>
  );
}

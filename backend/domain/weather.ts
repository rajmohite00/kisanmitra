export interface DistrictLocation {
  slug: string;
  name: string;
  state: string;
  latitude: number;
  longitude: number;
}

export const INDIAN_DISTRICTS: DistrictLocation[] = [
  { slug: "mumbai", name: "Mumbai", state: "Maharashtra", latitude: 19.076, longitude: 72.8777 },
  { slug: "thane", name: "Thane", state: "Maharashtra", latitude: 19.2183, longitude: 72.9781 },
  { slug: "nashik", name: "Nashik", state: "Maharashtra", latitude: 19.9975, longitude: 73.7898 },
  { slug: "pune", name: "Pune", state: "Maharashtra", latitude: 18.5204, longitude: 73.8567 },
  { slug: "sambhajinagar", name: "Chhatrapati Sambhajinagar", state: "Maharashtra", latitude: 19.8762, longitude: 75.3433 },
  { slug: "nagpur", name: "Nagpur", state: "Maharashtra", latitude: 21.1458, longitude: 79.0882 },
  { slug: "jalgaon", name: "Jalgaon", state: "Maharashtra", latitude: 21.0077, longitude: 75.5626 },
  { slug: "solapur", name: "Solapur", state: "Maharashtra", latitude: 17.6599, longitude: 75.9064 },
  { slug: "kolhapur", name: "Kolhapur", state: "Maharashtra", latitude: 16.705, longitude: 74.2433 },
  { slug: "satara", name: "Satara", state: "Maharashtra", latitude: 17.6805, longitude: 74.0183 },
  { slug: "sangli", name: "Sangli", state: "Maharashtra", latitude: 16.8524, longitude: 74.5815 },
  { slug: "ahmednagar", name: "Ahilyanagar", state: "Maharashtra", latitude: 19.0948, longitude: 74.748 },
  { slug: "amravati", name: "Amravati", state: "Maharashtra", latitude: 20.932, longitude: 77.7523 },
  { slug: "indore", name: "Indore", state: "Madhya Pradesh", latitude: 22.7196, longitude: 75.8577 },
  { slug: "bhopal", name: "Bhopal", state: "Madhya Pradesh", latitude: 23.2599, longitude: 77.4126 },
  { slug: "delhi", name: "Delhi", state: "Delhi", latitude: 28.6139, longitude: 77.209 },
  { slug: "karnal", name: "Karnal", state: "Haryana", latitude: 29.6857, longitude: 76.9905 },
  { slug: "ludhiana", name: "Ludhiana", state: "Punjab", latitude: 30.901, longitude: 75.8573 },
  { slug: "jaipur", name: "Jaipur", state: "Rajasthan", latitude: 26.9124, longitude: 75.7873 },
  { slug: "ahmedabad", name: "Ahmedabad", state: "Gujarat", latitude: 23.0225, longitude: 72.5714 },
  { slug: "surat", name: "Surat", state: "Gujarat", latitude: 21.1702, longitude: 72.8311 },
  { slug: "lucknow", name: "Lucknow", state: "Uttar Pradesh", latitude: 26.8467, longitude: 80.9462 },
  { slug: "patna", name: "Patna", state: "Bihar", latitude: 25.5941, longitude: 85.1376 },
  { slug: "hyderabad", name: "Hyderabad", state: "Telangana", latitude: 17.385, longitude: 78.4867 },
  { slug: "bengaluru", name: "Bengaluru", state: "Karnataka", latitude: 12.9716, longitude: 77.5946 },
  { slug: "chennai", name: "Chennai", state: "Tamil Nadu", latitude: 13.0827, longitude: 80.2707 },
  { slug: "kolkata", name: "Kolkata", state: "West Bengal", latitude: 22.5726, longitude: 88.3639 },
];

export interface DailyForecast {
  date: string;
  tempMinC: number;
  tempMaxC: number;
  precipitationProbPct: number;
}

export interface WeatherForecast {
  locationName: string;
  stateName: string | null;
  temperatureC: number;
  humidityPct: number;
  windKmh: number;
  precipitationProbPct: number;
  fetchedAt: string;
  daily: DailyForecast[];
  source: "open-meteo";
}

export type WeatherAdvisoryKey =
  | "rain_protect_harvest"
  | "high_wind_caution"
  | "high_heat_hydration"
  | "good_field_window";

/**
 * Deterministic, safe, non-chemical farming advisories derived solely from forecast values.
 */
export function generateWeatherAdvisories(
  forecast: Pick<
    WeatherForecast,
    "temperatureC" | "windKmh" | "precipitationProbPct" | "daily"
  >,
): WeatherAdvisoryKey[] {
  const keys: WeatherAdvisoryKey[] = [];
  const nextRain =
    forecast.precipitationProbPct >= 50 ||
    forecast.daily.slice(0, 2).some((d) => d.precipitationProbPct >= 60);

  if (nextRain) {
    keys.push("rain_protect_harvest");
  }
  if (forecast.windKmh >= 25) {
    keys.push("high_wind_caution");
  }
  if (forecast.temperatureC >= 37 || forecast.daily.some((d) => d.tempMaxC >= 38)) {
    keys.push("high_heat_hydration");
  }
  if (keys.length === 0) {
    keys.push("good_field_window");
  }
  return keys;
}

export function findDistrictBySlug(slug: string): DistrictLocation | undefined {
  const clean = slug.trim().toLowerCase();
  return INDIAN_DISTRICTS.find((d) => d.slug === clean);
}

/**
 * Finds the closest supported Indian district using Haversine great-circle distance.
 */
export function findClosestDistrict(
  latitude: number,
  longitude: number,
): DistrictLocation {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  let best = INDIAN_DISTRICTS[0]!;
  let bestDistKm = Number.POSITIVE_INFINITY;

  for (const d of INDIAN_DISTRICTS) {
    const dLat = toRad(d.latitude - latitude);
    const dLon = toRad(d.longitude - longitude);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(latitude)) *
        Math.cos(toRad(d.latitude)) *
        Math.sin(dLon / 2) ** 2;
    const distKm = 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    if (distKm < bestDistKm) {
      bestDistKm = distKm;
      best = d;
    }
  }
  return best;
}

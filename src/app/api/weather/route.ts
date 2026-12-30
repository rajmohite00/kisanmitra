import { NextResponse, type NextRequest } from "next/server";
import { findDistrictBySlug } from "@backend/domain/weather";
import { fetchOpenMeteoForecast } from "@backend/providers/weather";
import {
  checkRateLimit,
  getClientKeyFromHeaders,
} from "@backend/security/rate-limit";

export async function GET(request: NextRequest) {
  const rl = checkRateLimit({
    key: getClientKeyFromHeaders(request.headers, "weather"),
    limit: 30,
    windowMs: 60_000,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { ok: false, code: "RATE_LIMITED", message: "Too many requests. Try again shortly." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } },
    );
  }

  const { searchParams } = new URL(request.url);
  const districtSlug = searchParams.get("district");
  const latParam = searchParams.get("lat");
  const lonParam = searchParams.get("lon");

  if (latParam && lonParam) {
    const lat = Number(latParam);
    const lon = Number(lonParam);
    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lon) ||
      lat < -90 ||
      lat > 90 ||
      lon < -180 ||
      lon > 180
    ) {
      return NextResponse.json(
        { ok: false, code: "INVALID_COORDS", message: "Invalid coordinates." },
        { status: 400 },
      );
    }

    const result = await fetchOpenMeteoForecast({
      latitude: lat,
      longitude: lon,
      locationName: "Your selected location",
      stateName: null,
    });
    return NextResponse.json(result, { status: result.ok ? 200 : 503 });
  }

  const district = findDistrictBySlug(districtSlug ?? "");
  if (!district) {
    return NextResponse.json({ ok: false, code: "INVALID_DISTRICT" }, { status: 400 });
  }

  const result = await fetchOpenMeteoForecast({
    latitude: district.latitude,
    longitude: district.longitude,
    locationName: district.name,
    stateName: district.state,
  });

  return NextResponse.json(result, { status: result.ok ? 200 : 503 });
}

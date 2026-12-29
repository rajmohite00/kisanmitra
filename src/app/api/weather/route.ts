import { NextResponse, type NextRequest } from "next/server";
import { findDistrictBySlug, INDIAN_DISTRICTS } from "@backend/domain/weather";
import { fetchOpenMeteoForecast } from "@backend/providers/weather";

export async function GET(request: NextRequest) {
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

  const district =
    (districtSlug ? findDistrictBySlug(districtSlug) : undefined) ??
    INDIAN_DISTRICTS[0]!;

  const result = await fetchOpenMeteoForecast({
    latitude: district.latitude,
    longitude: district.longitude,
    locationName: district.name,
    stateName: district.state,
  });

  return NextResponse.json(result, { status: result.ok ? 200 : 503 });
}

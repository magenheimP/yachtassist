import type { NextRequest } from "next/server";
import { getForecast, HEADER_PLACE, WEATHER_PLACE_KEYS } from "@/lib/weather";

// The weather right now for the header badge (?place=kotor; Tivat without it).
// Pages are prerendered, so the badge asks for it from the browser instead of
// carrying an old one.
export async function GET(request: NextRequest) {
  const asked = request.nextUrl.searchParams.get("place");
  const place = WEATHER_PLACE_KEYS.find((key) => key === asked) ?? HEADER_PLACE;
  const forecast = await getForecast(place);
  if (!forecast) {
    return Response.json(null, {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }
  return Response.json(forecast.now, {
    headers: { "Cache-Control": "public, max-age=300, s-maxage=600" },
  });
}

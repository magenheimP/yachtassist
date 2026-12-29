import { connection } from "next/server";
import { getForecast, HEADER_PLACE } from "@/lib/weather";

// The weather right now for the header badge. Pages are prerendered, so the
// badge asks for it from the browser instead of carrying an old one.
export async function GET() {
  await connection();
  const forecast = await getForecast(HEADER_PLACE);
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

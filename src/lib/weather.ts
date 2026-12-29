// Weather and wind from MET Norway (the data behind yr.no). Free, also for
// commercial sites, under CC BY 4.0: keep the credit on the page. Their rules
// (https://api.met.no/doc/TermsOfService): say who we are in the User-Agent, at
// most 4 decimals in coordinates, and don't ask again within 3 hours outside the
// Nordics. For Montenegro it's a model with a grid of about 9 km, without gusts.
const API = "https://api.met.no/weatherapi/locationforecast/2.0/compact";
const USER_AGENT =
  "YachtAssistMontenegro/1.0 https://yachtassist.vercel.app github.com/magenheimP/yachtassist";
const HOUR = 60 * 60 * 1000;
const TIME_ZONE = "Europe/Podgorica";
const DAYS = 7;

export const WEATHER_PLACES = {
  tivat: { name: "Tivat", lat: 42.43, lon: 18.69 },
  hercegNovi: { name: "Herceg Novi", lat: 42.45, lon: 18.53 },
  kotor: { name: "Kotor", lat: 42.425, lon: 18.765 },
  budva: { name: "Budva", lat: 42.28, lon: 18.84 },
  bar: { name: "Bar", lat: 42.095, lon: 19.085 },
} as const;
export type WeatherPlace = keyof typeof WEATHER_PLACES;
export const WEATHER_PLACE_KEYS = Object.keys(WEATHER_PLACES) as WeatherPlace[];
// The one in the header until the visitor picks another (weatherPlace.ts).
export const HEADER_PLACE: WeatherPlace = "tivat";

// Labels are under Weather.skies.<key> in the messages.
export type Sky =
  | "clear"
  | "partlyCloudy"
  | "cloudy"
  | "fog"
  | "rain"
  | "heavyRain"
  | "snow"
  | "thunder";

export const COMPASS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"] as const;

type Conditions = {
  temperature: number; // °C
  wind: number; // Knots.
  windFrom: number; // Degrees.
  sky: Sky;
  night: boolean;
};
// Three hours, later in the forecast six. Wind is the strongest in that time.
export type WeatherRow = Conditions & { time: string; rain: number };
export type WeatherDay = {
  date: string;
  sky: Sky;
  low: number;
  high: number;
  wind: number;
  windFrom: number;
  rain: number; // mm
  rows: WeatherRow[];
};
export type Forecast = {
  place: WeatherPlace;
  updatedAt: string;
  now: Conditions;
  days: WeatherDay[];
};

export const compassPoint = (degrees: number) =>
  COMPASS[Math.round(degrees / 45) % 8];

// Beaufort 6 and up, when small craft are usually warned.
export const isStrongWind = (knots: number) => knots >= 22;

type Period = {
  summary?: { symbol_code?: string };
  details?: { precipitation_amount?: number };
};
type Entry = {
  time: string;
  data: {
    instant: {
      details: {
        air_temperature: number;
        wind_speed: number; // m/s
        wind_from_direction: number;
      };
    };
    next_1_hours?: Period;
    next_6_hours?: Period;
  };
};
type Answer = {
  properties: { meta: { updated_at: string }; timeseries: Entry[] };
};

// MET's codes, such as "lightrainshowers_day" or "heavyrainandthunder".
function skyOf(code: string): Sky {
  if (code.includes("thunder")) return "thunder";
  if (code.includes("snow") || code.includes("sleet")) return "snow";
  if (code.includes("heavyrain")) return "heavyRain";
  if (code.includes("rain")) return "rain";
  if (code.startsWith("fog")) return "fog";
  if (code.startsWith("clearsky")) return "clear";
  if (code.startsWith("fair") || code.startsWith("partlycloudy"))
    return "partlyCloudy";
  return "cloudy";
}

const localTime = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  hourCycle: "h23",
});
function local(time: string) {
  const parts = Object.fromEntries(
    localTime.formatToParts(new Date(time)).map((p) => [p.type, p.value]),
  );
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    hour: Number(parts.hour),
  };
}

const periodOf = ({ data }: Entry) => data.next_1_hours ?? data.next_6_hours;

function conditions(entry: Entry): Conditions {
  const { air_temperature, wind_speed, wind_from_direction } =
    entry.data.instant.details;
  const code = periodOf(entry)?.summary?.symbol_code ?? "cloudy";
  return {
    temperature: Math.round(air_temperature),
    wind: Math.round(wind_speed * 1.943844),
    windFrom: wind_from_direction,
    sky: skyOf(code),
    night: code.endsWith("_night"),
  };
}

const strongest = <T extends { wind: number }>(items: T[]) =>
  items.reduce((a, b) => (b.wind > a.wind ? b : a));

export function toForecast(
  place: WeatherPlace,
  { properties }: Answer,
  now: number,
): Forecast | null {
  const { timeseries } = properties;
  // The hour we're in, and everything after it.
  const start = Math.max(
    0,
    timeseries.findLastIndex(({ time }) => Date.parse(time) <= now),
  );
  const entries = timeseries.slice(start).filter(periodOf);
  if (!entries.length) return null;

  // Hours go in threes; six-hour steps stay as they are.
  const blocks = new Map<string, Entry[]>();
  for (const entry of entries) {
    const { date, hour } = local(entry.time);
    const block = entry.data.next_1_hours ? Math.floor(hour / 3) : `6-${hour}`;
    const key = `${date} ${block}`;
    blocks.set(key, [...(blocks.get(key) ?? []), entry]);
  }

  const days = new Map<string, WeatherRow[]>();
  for (const [key, block] of blocks) {
    const all = block.map(conditions);
    const { wind, windFrom } = strongest(all);
    const date = key.slice(0, 10);
    const row: WeatherRow = {
      ...all[0],
      wind,
      windFrom,
      time: block[0].time,
      rain: block.reduce(
        (sum, entry) =>
          sum + (periodOf(entry)?.details?.precipitation_amount ?? 0),
        0,
      ),
    };
    days.set(date, [...(days.get(date) ?? []), row]);
  }

  return {
    place,
    updatedAt: properties.meta.updated_at,
    now: conditions(entries[0]),
    days: [...days].slice(0, DAYS).map(([date, rows]) => {
      const { wind, windFrom } = strongest(rows);
      const temperatures = rows.map(({ temperature }) => temperature);
      // The sky around midday stands for the day.
      const midday = rows.reduce((a, b) =>
        Math.abs(local(b.time).hour - 13) < Math.abs(local(a.time).hour - 13)
          ? b
          : a,
      );
      return {
        date,
        // Thunder at any hour matters more than the midday sky.
        sky: rows.some(({ sky }) => sky === "thunder") ? "thunder" : midday.sky,
        low: Math.min(...temperatures),
        high: Math.max(...temperatures),
        wind,
        windFrom,
        rain: rows.reduce((sum, row) => sum + row.rain, 0),
        rows,
      };
    }),
  };
}

async function load(place: WeatherPlace, init: RequestInit) {
  const { lat, lon } = WEATHER_PLACES[place];
  const response = await fetch(`${API}?lat=${lat}&lon=${lon}&altitude=0`, {
    ...init,
    headers: { "User-Agent": USER_AGENT },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`MET Norway: ${response.status}`);
  return (await response.json()) as Answer;
}

// Null when there's no forecast we'd trust: an old one is worse than none.
export async function getForecast(
  place: WeatherPlace,
): Promise<Forecast | null> {
  const now = Date.now();
  const age = ({ properties }: Answer) =>
    now - Date.parse(properties.meta.updated_at);
  try {
    let answer = await load(place, { next: { revalidate: 3 * 3600 } });
    // Next.js serves the expired copy once while it fetches a new one. On a
    // quiet day that copy can be very old.
    if (age(answer) > 14 * HOUR) {
      answer = await load(place, { cache: "no-store" });
    }
    return age(answer) > 24 * HOUR ? null : toForecast(place, answer, now);
  } catch (error) {
    console.error("Weather:", error);
    return null;
  }
}

import type { Sky } from "@/lib/weather";

const CLOUD = "M7 17.5a4 4 0 0 1-.4-8A5.5 5.5 0 0 1 17 8.5a4.5 4.5 0 0 1 .5 9Z";
const HIGH_CLOUD =
  "M7 14.5a4 4 0 0 1-.4-8A5.5 5.5 0 0 1 17 5.5a4.5 4.5 0 0 1 .5 9Z";
const SUN =
  "M12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4";
const MOON = "M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z";

const PATHS: Record<Sky, string> = {
  clear: SUN,
  partlyCloudy:
    "M9 2.5v1.5M3.7 4.7l1 1M2 10h1.5M14.3 4.7l-1 1M5.6 11.8A4 4 0 1 1 12.7 8.3M9 20a3.5 3.5 0 0 1-.3-7 4.8 4.8 0 0 1 9.1-.8A4 4 0 0 1 18 20Z",
  cloudy: CLOUD,
  fog: `${HIGH_CLOUD}M5 18h14M7 21h10`,
  rain: `${HIGH_CLOUD}M9 18l-1 2.5M15 18l-1 2.5`,
  heavyRain: `${HIGH_CLOUD}M8 17.5 6.5 21.5M12 17.5l-1.5 4M16 17.5l-1.5 4`,
  snow: `${HIGH_CLOUD}M8 18.5h.01M12 18.5h.01M16 18.5h.01M10 21.5h.01M14 21.5h.01`,
  thunder: `${HIGH_CLOUD}M12.5 16.5 10 19.5h3.5L11 23`,
};

// Decorative: always next to the sky's name or a label that has it.
export function SkyIcon({
  sky,
  night,
  className,
}: {
  sky: Sky;
  night?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d={sky === "clear" && night ? MOON : PATHS[sky]} />
    </svg>
  );
}

// Points where the wind blows to; the text next to it says where it comes from.
export function WindArrow({
  from,
  className,
}: {
  from: number;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      style={{ transform: `rotate(${Math.round(from) + 180}deg)` }}
      aria-hidden
    >
      <path d="M12 2.5 18.5 20 12 16.5 5.5 20Z" />
    </svg>
  );
}

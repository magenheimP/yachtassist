"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { SkyIcon } from "@/components/WeatherIcons";
import {
  compassPoint,
  HEADER_PLACE,
  WEATHER_PLACES,
  type Forecast,
} from "@/lib/weather";

type Now = Forecast["now"];

// One request for both badges (header and phone strip) and all pages.
let latest: { at: number; request: Promise<Now | null> } | null = null;
function loadNow() {
  if (!latest || Date.now() - latest.at > 10 * 60 * 1000) {
    latest = {
      at: Date.now(),
      request: fetch("/api/weather")
        .then((response) => (response.ok ? response.json() : null))
        .catch(() => null),
    };
  }
  return latest.request;
}

// The weather and wind right now in the header, in the same frame as the fuel
// price; opens the full forecast. On phones the header has no room for a second
// frame, so there it's a strip under it. Without a forecast it's just the link.
export function WeatherBadge({ strip = false }: { strip?: boolean }) {
  const t = useTranslations("Weather");
  const [now, setNow] = useState<Now | null>(null);

  useEffect(() => {
    let active = true;
    const update = () =>
      loadNow().then((next) => {
        if (active) setNow(next);
      });
    update();
    // Pages stay open for hours; catch up when someone comes back to one.
    const onVisible = () => {
      if (document.visibilityState === "visible") update();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  const place = WEATHER_PLACES[HEADER_PLACE].name;
  const wind = now && {
    from: t(`compass.${compassPoint(now.windFrom)}`),
    speed: t("knots", { speed: now.wind }),
  };
  const label = now
    ? t("badgeLabel", {
        place,
        temperature: now.temperature,
        sky: t(`skies.${now.sky}`),
        from: t(`compassLong.${compassPoint(now.windFrom)}`),
        speed: now.wind,
      })
    : undefined;

  if (strip) {
    return (
      <Link
        href="/weather"
        aria-label={label}
        className="flex min-h-10 items-center justify-center gap-2 border-b border-border-soft/70 bg-white px-4 text-xs text-ink-soft md:hidden on-photo:border-y on-photo:border-white/15 on-photo:bg-transparent on-photo:text-white/80"
      >
        {now && wind ? (
          <>
            <SkyIcon
              sky={now.sky}
              night={now.night}
              className="h-4.5 w-4.5 text-cyan-600 on-photo:text-cyan-300"
            />
            {place}
            <span className="font-semibold text-ink on-photo:text-white">
              {t("degrees", { value: now.temperature })}
            </span>
            <span className="ml-2">{t("wind")}</span>
            <span className="font-semibold text-ink on-photo:text-white">
              {wind.from} {wind.speed}
            </span>
          </>
        ) : (
          t("title")
        )}
      </Link>
    );
  }

  return (
    <Link
      href="/weather"
      aria-label={label}
      title={label}
      className="group hidden min-w-28 shrink-0 items-center justify-center gap-2.5 rounded-xl border border-border-soft px-3 py-1.5 transition-colors hover:border-cyan-300 hover:bg-cyan-50 md:flex on-photo:border-white/25 on-photo:hover:border-white/40 on-photo:hover:bg-white/10"
    >
      {now && wind ? (
        <>
          <SkyIcon
            sky={now.sky}
            night={now.night}
            className="h-7 w-7 shrink-0 text-cyan-600 lg:max-xl:hidden on-photo:text-cyan-300"
          />
          <span className="grid grid-cols-[auto_auto] items-baseline gap-x-2 text-xs leading-tight">
            <span className="text-ink-soft on-photo:text-white/75">
              {place}
            </span>
            <span className="text-right font-semibold text-ink tabular-nums on-photo:text-white">
              {t("degrees", { value: now.temperature })}
            </span>
            <span className="text-cyan-700 on-photo:text-cyan-200">
              {t("wind")}
            </span>
            <span className="text-right font-semibold whitespace-nowrap text-navy-900 tabular-nums on-photo:text-white">
              {wind.from} {wind.speed}
            </span>
          </span>
        </>
      ) : (
        <span className="text-sm leading-7 font-medium text-ink-soft group-hover:text-ink on-photo:text-white/85 on-photo:group-hover:text-white">
          {t("title")}
        </span>
      )}
    </Link>
  );
}

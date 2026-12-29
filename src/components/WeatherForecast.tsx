"use client";

import { useState } from "react";
import { useFormatter, useTranslations } from "next-intl";
import { CheckIcon, ChevronDownIcon } from "@/components/icons";
import { SkyIcon, WindArrow } from "@/components/WeatherIcons";
import {
  compassPoint,
  isStrongWind,
  WEATHER_PLACES,
  type Forecast,
  type WeatherDay,
  type WeatherPlace,
} from "@/lib/weather";
import { setWeatherPlace, useWeatherPlace } from "@/lib/weatherPlace";

const TIME_ZONE = "Europe/Podgorica";

// The forecast for one place at a time: now, then seven days that open into
// three-hour steps.
export function WeatherForecast({ forecasts }: { forecasts: Forecast[] }) {
  const t = useTranslations("Weather");
  const format = useFormatter();
  const headerPlace = useWeatherPlace();
  // Opens on the place in the header until another one is tapped.
  const [tapped, setTapped] = useState<WeatherPlace | null>(null);
  const selected = tapped ?? headerPlace;
  const forecast =
    forecasts.find(({ place }) => place === selected) ?? forecasts[0];
  const { now } = forecast;

  return (
    <div>
      <div
        role="group"
        aria-label={t("places")}
        className="flex flex-wrap gap-2"
      >
        {forecasts.map(({ place }) => (
          <button
            key={place}
            type="button"
            aria-pressed={place === forecast.place}
            onClick={() => setTapped(place)}
            className={
              place === forecast.place
                ? "min-h-11 rounded-full border border-navy-900 bg-navy-900 px-5 text-sm font-semibold text-white"
                : "min-h-11 rounded-full border border-cyan-700 bg-white px-5 text-sm font-semibold text-cyan-700 transition-colors hover:bg-cyan-50"
            }
          >
            {WEATHER_PLACES[place].name}
          </button>
        ))}
      </div>

      <div className="mt-4 flex min-h-11 items-center text-sm">
        {forecast.place === headerPlace ? (
          <p role="status" className="flex items-center gap-2 text-ink-soft">
            <CheckIcon className="h-4 w-4 shrink-0 text-cyan-700" />
            {t("inHeader", { place: WEATHER_PLACES[forecast.place].name })}
          </p>
        ) : (
          <button
            type="button"
            onClick={() => setWeatherPlace(forecast.place)}
            className="min-h-11 text-left font-semibold text-cyan-700 underline decoration-cyan-300 underline-offset-2 hover:text-cyan-600"
          >
            {t("showInHeader", { place: WEATHER_PLACES[forecast.place].name })}
          </button>
        )}
      </div>

      <section className="mt-4 grid gap-5 sm:grid-cols-2">
        <div className="rounded-2xl border border-border-soft bg-white p-6 sm:p-8">
          <h2 className="text-sm font-semibold tracking-wide text-ink-soft uppercase">
            {t("now")}
          </h2>
          <p className="mt-3 flex items-center gap-4 text-4xl tracking-tight text-ink">
            <SkyIcon
              sky={now.sky}
              night={now.night}
              className="h-10 w-10 text-cyan-600"
            />
            {t("degreesC", { value: now.temperature })}
          </p>
          <p className="mt-2 text-ink-soft">{t(`skies.${now.sky}`)}</p>
        </div>
        <div className="rounded-2xl border border-cyan-200 bg-cyan-50 p-6 sm:p-8">
          <h2 className="text-sm font-semibold tracking-wide text-cyan-700 uppercase">
            {t("wind")}
          </h2>
          <p className="mt-3 flex items-center gap-4 text-4xl tracking-tight text-navy-900">
            <WindArrow from={now.windFrom} className="h-9 w-9 text-cyan-700" />
            {t("knots", { speed: now.wind })}
          </p>
          <p className="mt-2 text-cyan-800">
            {t("from", {
              direction: t(`compassLong.${compassPoint(now.windFrom)}`),
            })}
          </p>
        </div>
      </section>

      <h2 className="mt-12 text-2xl font-medium tracking-tight text-ink">
        {t("days")}
      </h2>
      <div className="mt-5 space-y-3">
        {forecast.days.map((day, index) => (
          <Day key={`${forecast.place}-${day.date}`} day={day} open={!index} />
        ))}
      </div>

      <p className="mt-6 text-sm text-ink-soft">
        {t("updated", {
          time: format.dateTime(new Date(forecast.updatedAt), {
            day: "numeric",
            month: "long",
            hour: "2-digit",
            minute: "2-digit",
            hourCycle: "h23",
            timeZone: TIME_ZONE,
          }),
        })}
      </p>
    </div>
  );
}

function Day({ day, open }: { day: WeatherDay; open: boolean }) {
  const t = useTranslations("Weather");
  const format = useFormatter();
  return (
    <details
      open={open}
      className="group rounded-2xl border border-border-soft bg-white transition-colors hover:border-cyan-300"
    >
      <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-5 gap-y-1 rounded-2xl px-5 py-4 focus-visible:ring-4 focus-visible:ring-cyan-500/20 focus-visible:outline-none [&::-webkit-details-marker]:hidden">
        <SkyIcon sky={day.sky} className="h-7 w-7 shrink-0 text-cyan-600" />
        <span className="min-w-0 flex-1 basis-40">
          <span className="block font-semibold text-ink">
            {format.dateTime(new Date(`${day.date}T12:00:00Z`), {
              weekday: "long",
              day: "numeric",
              month: "short",
              timeZone: "UTC",
            })}
          </span>
          <span className="block text-sm text-ink-soft">
            {t(`skies.${day.sky}`)}
          </span>
        </span>
        <ChevronDownIcon className="h-5 w-5 shrink-0 text-cyan-600 transition-transform group-open:rotate-180 sm:order-2" />
        <span className="flex w-full flex-wrap items-center gap-x-5 pl-12 text-sm tabular-nums sm:w-auto sm:pl-0">
          <span className="font-semibold text-ink">
            {t("range", { low: day.low, high: day.high })}
          </span>
          <Wind knots={day.wind} from={day.windFrom} upTo />
        </span>
      </summary>
      <div className="px-5 pb-4">
        <table className="w-full text-sm tabular-nums">
          <thead className="text-left text-ink-soft">
            <tr>
              <th className="py-2 font-medium">{t("time")}</th>
              <th className="py-2 font-medium">{t("sky")}</th>
              <th className="py-2 pl-2 font-medium">{t("wind")}</th>
              <th className="py-2 pl-2 text-right font-medium">{t("rain")}</th>
            </tr>
          </thead>
          <tbody>
            {day.rows.map((row) => (
              <tr key={row.time} className="border-t border-border-soft">
                <td className="py-2.5 pr-3 text-ink-soft">
                  {format.dateTime(new Date(row.time), {
                    hour: "2-digit",
                    minute: "2-digit",
                    hourCycle: "h23",
                    timeZone: TIME_ZONE,
                  })}
                </td>
                <td className="py-2.5">
                  <span className="flex items-center gap-2 font-semibold text-ink">
                    <SkyIcon
                      sky={row.sky}
                      night={row.night}
                      className="h-5 w-5 shrink-0 text-cyan-600"
                    />
                    {t("degrees", { value: row.temperature })}
                    <span className="hidden font-normal text-ink-soft sm:inline">
                      {t(`skies.${row.sky}`)}
                    </span>
                    <span className="sr-only sm:hidden">
                      {t(`skies.${row.sky}`)}
                    </span>
                  </span>
                </td>
                <td className="py-2.5 pl-2">
                  <Wind knots={row.wind} from={row.windFrom} />
                </td>
                <td className="py-2.5 pl-2 text-right whitespace-nowrap text-ink-soft">
                  {row.rain >= 0.1
                    ? t("mm", {
                        amount: format.number(row.rain, {
                          maximumFractionDigits: 1,
                        }),
                      })
                    : "–"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

function Wind({
  knots,
  from,
  upTo,
}: {
  knots: number;
  from: number;
  upTo?: boolean;
}) {
  const t = useTranslations("Weather");
  const strong = isStrongWind(knots);
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap ${strong ? "font-semibold text-red-700" : "text-ink"}`}
    >
      <WindArrow
        from={from}
        className={`h-3.5 w-3.5 shrink-0 ${strong ? "" : "text-cyan-700"}`}
      />
      {t(`compass.${compassPoint(from)}`)}{" "}
      {upTo ? t("upTo", { speed: knots }) : t("knots", { speed: knots })}
      {strong && <span className="sr-only">{t("strong")}</span>}
    </span>
  );
}

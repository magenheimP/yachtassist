import type { Metadata } from "next";
import { connection } from "next/server";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { InfoIcon } from "@/components/icons";
import { PageHeader } from "@/components/PageHeader";
import { WeatherForecast } from "@/components/WeatherForecast";
import { getForecast, WEATHER_PLACE_KEYS } from "@/lib/weather";

const link =
  "font-medium text-cyan-700 underline decoration-cyan-300 underline-offset-2 hover:text-cyan-600";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/weather">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Weather" });
  return {
    title: t("metaTitle"),
    description: t("intro"),
    openGraph: { title: t("metaTitle"), description: t("intro") },
  };
}

export default async function WeatherPage({
  params,
}: PageProps<"/[locale]/weather">) {
  const { locale } = await params;
  setRequestLocale(locale);
  // Always for the hour someone opens it, never prerendered.
  await connection();
  const t = await getTranslations("Weather");
  const all = await Promise.all(WEATHER_PLACE_KEYS.map(getForecast));
  const forecasts = all.filter((forecast) => forecast !== null);
  const external = (href: string) =>
    function External(chunks: React.ReactNode) {
      return (
        <a href={href} target="_blank" rel="noopener" className={link}>
          {chunks}
        </a>
      );
    };

  return (
    <div>
      <PageHeader kicker={t("kicker")} title={t("title")} intro={t("intro")} />
      <div className="mx-auto max-w-3xl px-6 py-10 sm:py-16">
        {forecasts.length > 0 ? (
          <WeatherForecast forecasts={forecasts} />
        ) : (
          <p className="text-lg text-ink">{t("unavailable")}</p>
        )}
        <p className="mt-10 flex gap-3 rounded-2xl bg-cyan-50 px-5 py-4 leading-relaxed text-ink">
          <InfoIcon className="mt-0.5 h-5 w-5 shrink-0 text-cyan-700" />
          <span>
            {t.rich("caution", { link: external("https://www.meteo.co.me") })}
          </span>
        </p>
        <p className="mt-6 text-sm text-ink-soft">
          {t.rich("credit", {
            source: external("https://www.met.no/en"),
            license: external("https://creativecommons.org/licenses/by/4.0/"),
          })}
        </p>
      </div>
    </div>
  );
}

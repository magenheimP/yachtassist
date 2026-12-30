import type { Metadata } from "next";
import {
  getFormatter,
  getTranslations,
  setRequestLocale,
} from "next-intl/server";
import { HubPage, hubPageMetadata } from "@/components/HubArticlePage";
import { PhoneIcon } from "@/components/icons";
import {
  EMERGENCY_CHECKED,
  MAIN_NUMBERS,
  SERVICE_NUMBERS,
} from "@/lib/emergencyNumbers";

const SAY = ["where", "who", "what", "people", "stay"] as const;
const tel = (number: string) => `tel:${number.replace(/\s/g, "")}`;

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/emergency">): Promise<Metadata> {
  const { locale } = await params;
  return hubPageMetadata(locale, "Emergency");
}

export default async function EmergencyPage({
  params,
}: PageProps<"/[locale]/emergency">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Emergency");
  const format = await getFormatter();

  return (
    <HubPage title={t("title")} intro={t("intro")}>
      <ul className="mt-8 grid gap-3 sm:grid-cols-2">
        {MAIN_NUMBERS.map(({ key, number }) => (
          <li key={key}>
            <a
              href={tel(number)}
              className="flex h-full flex-col rounded-2xl border border-accent/40 bg-navy-900 p-6 text-white transition-colors hover:bg-navy-800"
            >
              <span className="text-lg font-semibold">
                {t(`numbers.${key}.title`)}
              </span>
              <span className="mt-2 flex items-center gap-3 text-5xl font-semibold tracking-tight">
                <PhoneIcon className="h-8 w-8 shrink-0 text-cyan-400" />
                {number}
              </span>
              <span className="mt-3 leading-relaxed text-white/80">
                {t(`numbers.${key}.text`)}
              </span>
            </a>
          </li>
        ))}
      </ul>

      <ul className="mt-6 divide-y divide-border-soft rounded-2xl border border-border-soft">
        {SERVICE_NUMBERS.map(({ key, number }) => (
          <li key={key}>
            <a
              href={tel(number)}
              className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-5 py-4 transition-colors hover:bg-surface-alt sm:px-6"
            >
              <span className="min-w-0">
                <span className="block font-semibold text-ink">
                  {t(`numbers.${key}.title`)}
                </span>
                <span className="block text-sm text-ink-soft">
                  {t(`numbers.${key}.text`)}
                </span>
              </span>
              <span className="flex items-center gap-2 text-2xl font-semibold whitespace-nowrap text-accent">
                <PhoneIcon className="h-5 w-5 shrink-0" />
                {number}
              </span>
            </a>
          </li>
        ))}
      </ul>

      <h2 className="mt-12 text-2xl font-medium tracking-tight text-ink sm:text-3xl">
        {t("sayTitle")}
      </h2>
      <ol className="mt-4 list-decimal space-y-2 pl-6 leading-relaxed text-ink-soft marker:font-semibold marker:text-accent">
        {SAY.map((key) => (
          <li key={key} className="pl-1">
            {t(`say.${key}`)}
          </li>
        ))}
      </ol>

      <p className="mt-10 text-sm text-ink-soft">
        {t("checked", {
          date: format.dateTime(new Date(EMERGENCY_CHECKED), {
            dateStyle: "long",
            timeZone: "UTC",
          }),
        })}
      </p>
    </HubPage>
  );
}

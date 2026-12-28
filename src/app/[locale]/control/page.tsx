import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ControlPanel } from "@/components/ControlPanel";
import { getLatestFuelPrice } from "@/lib/fuelPrice";
import { trialOnly } from "@/lib/trial";

// The partner's control panel, trial version. Not linked anywhere and kept out of
// search results; it holds only made-up data. The real one goes behind /admin.
export async function generateMetadata({
  params,
}: PageProps<"/[locale]/control">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Control" });
  return { title: t("title"), robots: { index: false, follow: false } };
}

export default async function ControlPage({
  params,
}: PageProps<"/[locale]/control">) {
  const { locale } = await params;
  trialOnly();
  setRequestLocale(locale);
  const t = await getTranslations("Control");
  const fuelPrice = await getLatestFuelPrice();

  return (
    <div>
      <div className="border-b border-border-soft bg-surface-alt">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-9">
          <h1 className="text-3xl tracking-tight text-ink sm:text-5xl">
            {t("title")}
          </h1>
          <p className="mt-2 text-ink-soft sm:text-lg">{t("intro")}</p>
        </div>
      </div>
      <ControlPanel fuelUpdatedAt={fuelPrice?.createdAt.toISOString()} />
    </div>
  );
}

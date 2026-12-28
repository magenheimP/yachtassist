import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PageHeader } from "@/components/PageHeader";
import { CheckIcon } from "@/components/icons";
import { ContractorDirectory } from "@/components/ContractorDirectory";
import { TRANSFER_CATEGORIES } from "@/lib/contractors";
import { trialOnly } from "@/lib/trial";

// Taxis, private transfers and car hire for crew and guests.
export async function generateMetadata({
  params,
}: PageProps<"/[locale]/transfers">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Transfers" });
  return {
    title: t("title"),
    description: t("intro"),
    openGraph: { title: t("title"), description: t("intro") },
  };
}

export default async function TransfersPage({
  params,
}: PageProps<"/[locale]/transfers">) {
  const { locale } = await params;
  trialOnly();
  setRequestLocale(locale);
  const t = await getTranslations("Transfers");
  const contractors = await getTranslations("Contractors");

  return (
    <div>
      <PageHeader kicker={t("kicker")} title={t("title")} intro={t("intro")} />
      <div className="mx-auto max-w-3xl px-6 py-10 sm:py-16">
        <p className="mb-6 flex items-start gap-2.5 font-medium text-ink">
          <CheckIcon className="mt-1 h-4 w-4 shrink-0 text-cyan-700" />
          {contractors("checkedNote")}
        </p>
        <ContractorDirectory
          categories={TRANSFER_CATEGORIES}
          searchPlaceholder={t("searchPlaceholder")}
        />
        <p className="mt-14 border-l-2 border-cyan-500 pl-4 text-sm text-ink-soft">
          {contractors.rich("listingNote", {
            contact: (chunks) => (
              <Link
                href="/contact"
                className="font-medium text-cyan-700 underline decoration-cyan-300 underline-offset-2 hover:text-cyan-600"
              >
                {chunks}
              </Link>
            ),
          })}
        </p>
      </div>
    </div>
  );
}

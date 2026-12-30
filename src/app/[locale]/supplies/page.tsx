import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PageHeader } from "@/components/PageHeader";
import { CheckIcon } from "@/components/icons";
import { ContractorDirectory } from "@/components/ContractorDirectory";
import { SUPPLY_CATEGORIES } from "@/lib/contractors";
import { TRIAL } from "@/lib/trial";

// What captains buy or need ashore. Whoever works on the boat is on Contractors.
export async function generateMetadata({
  params,
}: PageProps<"/[locale]/supplies">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Supplies" });
  return {
    title: t("title"),
    description: t("intro"),
    openGraph: { title: t("title"), description: t("intro") },
  };
}

export default async function SuppliesPage({
  params,
}: PageProps<"/[locale]/supplies">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Supplies");
  const contractors = await getTranslations("Contractors");

  return (
    <div>
      <PageHeader
        kicker={t("kicker")}
        title={t("title")}
        intro={t(TRIAL ? "introTrial" : "intro")}
      />
      <div className="mx-auto max-w-3xl px-6 py-10 sm:py-16">
        {TRIAL && (
          <p className="mb-6 flex items-start gap-2.5 font-medium text-ink">
            <CheckIcon className="mt-1 h-4 w-4 shrink-0 text-accent" />
            {contractors("checkedNote")}
          </p>
        )}
        <ContractorDirectory
          categories={SUPPLY_CATEGORIES}
          searchPlaceholder={t("searchPlaceholder")}
        />
        <p className="mt-6 text-ink-soft">
          {t.rich("seeContractors", {
            link: (chunks) => (
              <Link
                href="/contractors"
                className="font-medium text-accent underline decoration-accent/40 underline-offset-2 hover:text-ink"
              >
                {chunks}
              </Link>
            ),
            agents: (chunks) => (
              <Link
                href="/port-agents"
                className="font-medium text-accent underline decoration-accent/40 underline-offset-2 hover:text-ink"
              >
                {chunks}
              </Link>
            ),
          })}
        </p>

        <p className="mt-14 border-l-2 border-cyan-500 pl-4 text-sm text-ink-soft">
          {contractors.rich("listingNote", {
            contact: (chunks) => (
              <Link
                href="/contact"
                className="font-medium text-accent underline decoration-accent/40 underline-offset-2 hover:text-ink"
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

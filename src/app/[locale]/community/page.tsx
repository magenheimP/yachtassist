import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CommunityChat } from "@/components/CommunityChat";

// Kept out of search results and the sitemap while the chat is a trial.
export async function generateMetadata({
  params,
}: PageProps<"/[locale]/community">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Community" });
  return {
    title: t("title"),
    description: t("intro"),
    robots: { index: false },
  };
}

export default async function CommunityPage({
  params,
}: PageProps<"/[locale]/community">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Community");

  return (
    <div>
      {/* Lower than PageHeader, so the chat starts high on the screen. */}
      <div className="border-b border-border-soft bg-surface-alt">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-9">
          <h1 className="text-3xl tracking-tight text-ink sm:text-5xl">
            {t("title")}
          </h1>
          <p className="mt-2 text-ink-soft sm:text-lg">{t("intro")}</p>
        </div>
      </div>
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
        <CommunityChat />
      </div>
    </div>
  );
}

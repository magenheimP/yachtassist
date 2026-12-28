import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CommunityHeader } from "@/components/CommunityHeader";
import { CommunityForum } from "@/components/CommunityForum";
import { trialOnly } from "@/lib/trial";

// Kept out of search results and the sitemap while it's a trial.
export async function generateMetadata({
  params,
}: PageProps<"/[locale]/community/forum">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Community.forum" });
  return {
    title: t("title"),
    description: t("intro"),
    robots: { index: false },
  };
}

export default async function ForumPage({
  params,
}: PageProps<"/[locale]/community/forum">) {
  const { locale } = await params;
  trialOnly();
  setRequestLocale(locale);
  const t = await getTranslations("Community.forum");

  return (
    <div>
      <CommunityHeader title={t("title")} intro={t("intro")} />
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
        <CommunityForum />
      </div>
    </div>
  );
}

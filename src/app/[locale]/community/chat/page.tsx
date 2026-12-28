import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CommunityHeader } from "@/components/CommunityHeader";
import { CommunityChat } from "@/components/CommunityChat";
import { trialOnly } from "@/lib/trial";

// Kept out of search results and the sitemap while it's a trial.
export async function generateMetadata({
  params,
}: PageProps<"/[locale]/community/chat">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Community.chat" });
  return {
    title: t("title"),
    description: t("intro"),
    robots: { index: false },
  };
}

export default async function ChatPage({
  params,
}: PageProps<"/[locale]/community/chat">) {
  const { locale } = await params;
  trialOnly();
  setRequestLocale(locale);
  const t = await getTranslations("Community.chat");

  return (
    <div>
      <CommunityHeader title={t("title")} intro={t("intro")} />
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
        <CommunityChat />
      </div>
    </div>
  );
}

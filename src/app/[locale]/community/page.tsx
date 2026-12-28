import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ComingSoonPage } from "@/components/ComingSoonPage";
import { CommunityHeader } from "@/components/CommunityHeader";
import { ChatIcon, ForumIcon } from "@/components/icons";
import { TRIAL } from "@/lib/trial";

const PARTS = [
  { key: "forum", icon: ForumIcon },
  { key: "chat", icon: ChatIcon },
] as const;

// The choice between the forum and the live chat. The header's Community menu
// offers the same two; this page is for links to /community. Outside the trial
// (src/lib/trial.ts) it only says the page is coming.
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
  if (!TRIAL) return <ComingSoonPage locale={locale} namespace="Community" />;
  setRequestLocale(locale);
  const t = await getTranslations("Community");

  return (
    <div>
      <CommunityHeader title={t("title")} intro={t("introTrial")} />
      <ul className="mx-auto grid max-w-6xl gap-4 px-4 py-6 sm:grid-cols-2 sm:px-6 sm:py-10">
        {PARTS.map(({ key, icon: Icon }) => (
          <li key={key}>
            <Link
              href={`/community/${key}`}
              className="block h-full rounded-2xl border border-border-soft bg-white p-6 transition-colors hover:border-cyan-500 sm:p-8"
            >
              <Icon className="h-8 w-8 text-cyan-700" />
              <span className="mt-4 block text-2xl font-medium tracking-tight text-ink">
                {t(`${key}.title`)}
              </span>
              <span className="mt-2 block leading-relaxed text-ink-soft">
                {t(`${key}.intro`)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/PageHeader";
import { LogInForm } from "@/components/LogInForm";
import { trialOnly } from "@/lib/trial";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/log-in">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "LogIn" });
  return { title: t("title"), robots: { index: false } };
}

export default async function LogInPage({
  params,
}: PageProps<"/[locale]/log-in">) {
  const { locale } = await params;
  trialOnly();
  setRequestLocale(locale);
  const t = await getTranslations("LogIn");

  return (
    <div>
      <PageHeader kicker={t("kicker")} title={t("title")} />
      <div className="mx-auto max-w-3xl px-6 py-10 sm:py-16">
        <LogInForm />
      </div>
    </div>
  );
}

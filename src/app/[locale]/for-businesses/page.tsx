import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { BusinessCard } from "@/components/BusinessCard";
import { PageHeader } from "@/components/PageHeader";
import { QuoteRequestCard } from "@/components/QuoteRequestCard";
import { CheckIcon } from "@/components/icons";
import { EXAMPLE_BUSINESS, EXAMPLE_REQUEST } from "@/content/exampleBusiness";
import { trialOnly } from "@/lib/trial";

const BENEFITS = ["profile", "quotes", "verified", "contact"] as const;
const STEPS = ["signUp", "live", "call"] as const;
const QUOTE_STEPS = ["ask", "receive", "offer"] as const;

const heading = "text-2xl font-medium tracking-tight text-ink sm:text-3xl";

// For contractors and port agents: why and how to get listed. The partner sends
// it to them when he calls. Kept out of search results and the sitemap until
// accounts are real (see FOR_PETAR.md).
export async function generateMetadata({
  params,
}: PageProps<"/[locale]/for-businesses">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "ForBusinesses" });
  return {
    title: t("kicker"),
    description: t("intro"),
    openGraph: { title: t("title"), description: t("intro") },
    robots: { index: false },
  };
}

export default async function ForBusinessesPage({
  params,
}: PageProps<"/[locale]/for-businesses">) {
  const { locale } = await params;
  trialOnly();
  setRequestLocale(locale);
  const t = await getTranslations("ForBusinesses");

  const signUp = (
    <Link
      href="/sign-up"
      className="inline-flex min-h-12 items-center rounded-full bg-cyan-400 px-7 font-semibold text-navy-900 transition-colors hover:bg-cyan-300"
    >
      {t("cta")}
    </Link>
  );

  return (
    <div>
      <PageHeader kicker={t("kicker")} title={t("title")} intro={t("intro")} />
      <div className="mx-auto max-w-3xl space-y-16 px-6 py-10 sm:py-16">
        <section className="rounded-2xl border border-accent/40 bg-navy-900 p-6 text-white sm:p-8">
          <h2 className="text-2xl font-medium tracking-tight sm:text-3xl">
            {t("freeTitle")}
          </h2>
          <p className="mt-3 max-w-prose leading-relaxed text-white/80">
            {t("freeText")}
          </p>
          <Link
            href="/sign-up"
            className="mt-6 inline-flex min-h-12 items-center rounded-full bg-cyan-400 px-7 font-semibold text-navy-900 transition-colors hover:bg-cyan-300"
          >
            {t("cta")}
          </Link>
        </section>

        <section>
          <h2 className={heading}>{t("benefitsTitle")}</h2>
          <ul className="mt-6 grid gap-x-10 gap-y-7 sm:grid-cols-2">
            {BENEFITS.map((key) => (
              <li key={key} className="flex gap-3">
                <CheckIcon className="mt-1.5 h-4 w-4 shrink-0 text-accent" />
                <div>
                  <h3 className="text-lg font-semibold text-ink">
                    {t(`benefits.${key}.title`)}
                  </h3>
                  <p className="mt-1 leading-relaxed text-ink-soft">
                    {t(`benefits.${key}.text`)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className={heading}>{t("exampleProfile.title")}</h2>
          <p className="mt-3 leading-relaxed text-ink-soft">
            {t("exampleProfile.text")}
          </p>
          <Example note={t("exampleProfile.note")} inert>
            <BusinessCard business={EXAMPLE_BUSINESS} open />
          </Example>
        </section>

        <section>
          <h2 className={heading}>{t("quotesTitle")}</h2>
          <Steps
            steps={QUOTE_STEPS.map((key) => ({
              key,
              title: t(`quoteSteps.${key}.title`),
              text: t(`quoteSteps.${key}.text`),
            }))}
          />
          <Example note={t("exampleRequest.note")}>
            <QuoteRequestCard
              request={EXAMPLE_REQUEST}
              viewer="business"
              example
            />
          </Example>
        </section>

        <section>
          <h2 className={heading}>{t("stepsTitle")}</h2>
          <Steps
            steps={STEPS.map((key) => ({
              key,
              title: t(`steps.${key}.title`),
              text: t(`steps.${key}.text`),
            }))}
          />
        </section>

        <section>
          <h2 className={heading}>{t("laterTitle")}</h2>
          <p className="mt-3 leading-relaxed text-ink-soft">{t("laterText")}</p>
          <div className="mt-8">{signUp}</div>
        </section>
      </div>
    </div>
  );
}

// A card as it looks on the site. Its phone and email don't exist, so they can't
// be tapped. The note says that it's an example.
function Example({
  note,
  inert,
  children,
}: {
  note: string;
  inert?: boolean;
  children: React.ReactNode;
}) {
  return (
    <figure className="mt-6 rounded-3xl bg-surface-alt p-3 sm:p-5">
      <figcaption className="px-2 pb-3 text-sm text-ink-soft">
        {note}
      </figcaption>
      <ul inert={inert}>{children}</ul>
    </figure>
  );
}

function Steps({
  steps,
}: {
  steps: { key: string; title: string; text: string }[];
}) {
  return (
    <ol className="mt-6 space-y-6">
      {steps.map(({ key, title, text }, index) => (
        <li key={key} className="flex gap-4">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cyan-50 font-semibold text-accent">
            {index + 1}
          </span>
          <div className="pt-1">
            <h3 className="text-lg font-semibold text-ink">{title}</h3>
            <p className="mt-1 leading-relaxed text-ink-soft">{text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

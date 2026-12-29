import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { HUB_HOME } from "@/lib/hub";

export const metadata: Metadata = { title: "Page not found" };

// Wrong addresses, and pages hidden outside the trial (src/lib/trial.ts).
export default function NotFound() {
  const t = useTranslations("NotFound");
  const nav = useTranslations("Nav");
  const links = [
    { href: HUB_HOME, label: t("guide") },
    { href: "/contractors", label: nav("contractors") },
    { href: "/port-agents", label: nav("portAgents") },
    { href: "/emergency", label: t("emergency") },
  ];

  return (
    <div className="mx-auto w-full max-w-3xl px-6 py-14 sm:py-24">
      <h1 className="text-4xl tracking-tight text-ink sm:text-6xl">
        {t("title")}
      </h1>
      <p className="mt-4 text-lg leading-relaxed text-ink-soft">{t("text")}</p>
      <ul className="mt-8 max-w-md divide-y divide-border-soft rounded-2xl border border-border-soft">
        {links.map(({ href, label }) => (
          <li key={href}>
            <Link
              href={href}
              className="flex min-h-13 items-center justify-between gap-4 px-5 font-semibold text-cyan-700 hover:text-cyan-600"
            >
              {label}
              <span aria-hidden>&rarr;</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

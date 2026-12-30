import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { SiteLogo } from "@/components/SiteLogo";
import { HUB_SECTIONS } from "@/lib/hub";
import { TRIAL } from "@/lib/trial";

export function SiteFooter() {
  const t = useTranslations("Footer");
  const nav = useTranslations("Nav");
  const hub = useTranslations("Hub");
  const year = new Date().getFullYear();

  const groups = [
    {
      title: nav("guide"),
      links: [
        ...HUB_SECTIONS.filter((section) => !section.soon).map((section) => ({
          href: section.href,
          label: hub(`${section.key}Tab`),
        })),
        { href: "/fuel-price", label: nav("fuelPrice") },
        { href: "/weather", label: nav("weather") },
      ],
    },
    {
      title: nav("services"),
      links: [
        { href: "/contractors", label: nav("contractors") },
        { href: "/supplies", label: nav("supplies") },
        ...(TRIAL ? [{ href: "/transfers", label: nav("transfers") }] : []),
        { href: "/port-agents", label: nav("portAgents") },
      ],
    },
    {
      title: t("more"),
      links: [
        ...(TRIAL
          ? [
              { href: "/community/forum", label: nav("forum") },
              { href: "/community/chat", label: nav("chat") },
              { href: "/for-businesses", label: nav("forBusinesses") },
              { href: "/sign-up", label: nav("signUp") },
            ]
          : []),
        { href: "/contact", label: nav("contact") },
      ],
    },
  ];

  return (
    <footer className="mt-auto border-t border-white/15 bg-navy-900/90 text-white/70">
      <div className="mx-auto max-w-6xl px-6 py-14">
        <div className="flex flex-col justify-between gap-10 lg:flex-row">
          <div className="max-w-xs">
            <SiteLogo className="text-white" accentClassName="text-cyan-400" />
            <p className="mt-4 text-sm leading-relaxed">{t("tagline")}</p>
          </div>
          <nav className="grid gap-x-10 gap-y-8 text-sm sm:grid-cols-3 lg:gap-x-14">
            {groups.map(({ title, links }) => (
              <div key={title}>
                <h2 className="font-semibold text-white">{title}</h2>
                {/* Tall enough to tap on phones, two columns to save space. */}
                <ul className="mt-2 max-sm:grid max-sm:grid-cols-2 max-sm:gap-x-6 sm:mt-3 sm:space-y-2">
                  {links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="transition-colors hover:text-cyan-300 max-sm:flex max-sm:min-h-11 max-sm:items-center max-sm:py-1"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <p className="mt-12 border-t border-white/10 pt-6 text-xs text-white/50">
          &copy; {year} Yacht Assist Montenegro. {t("rights")}
        </p>
      </div>
    </footer>
  );
}

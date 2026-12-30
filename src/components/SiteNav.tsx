import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { AccountLink } from "@/components/AccountLink";
import { BusinessHeader, BusinessSwitch } from "@/components/BusinessSite";
import { HeaderMenu } from "@/components/HeaderMenu";
import { FuelPriceBadge } from "@/components/FuelPriceBadge";
import { HeaderShell } from "@/components/HeaderShell";
import { MobileMenu } from "@/components/MobileMenu";
import { NavLink } from "@/components/NavLink";
import { WeatherBadge } from "@/components/WeatherBadge";
import { SiteLogo } from "@/components/SiteLogo";
import { HEADER_MENUS } from "@/lib/headerMenus";
import { TRIAL } from "@/lib/trial";

export function SiteNav() {
  const t = useTranslations("Nav");
  // Small uppercase links; the current page turns cyan (HeaderMenu).
  const navItem =
    "whitespace-nowrap font-medium tracking-[0.08em] uppercase transition-colors hover:text-accent on-photo:hover:text-cyan-300";

  return (
    <HeaderShell strip={<WeatherBadge strip />}>
      <nav className="mx-auto flex w-full max-w-[90rem] items-center gap-2 px-4 py-4 max-[359px]:px-3 sm:gap-4 sm:px-8 lg:px-10 lg:py-6">
        <Link
          href="/"
          className="-my-2 shrink-0 py-2"
          aria-label="Yacht Assist Montenegro"
        >
          <SiteLogo
            className="text-ink on-photo:text-white"
            accentClassName="text-accent on-photo:text-cyan-300"
          />
        </Link>
        <BusinessSwitch
          business={<BusinessHeader weather={<WeatherBadge />} />}
        >
          <ul className="ml-auto hidden items-center gap-6 text-[13px] text-ink lg:flex xl:gap-9 on-photo:text-white">
            {/* The site's three parts. Contact is in the footer. */}
            {HEADER_MENUS.map((menu) => (
              <li key={menu}>
                <HeaderMenu menu={menu} triggerClassName={navItem} />
              </li>
            ))}
            {!TRIAL && (
              <li>
                <NavLink href="/community" className={navItem}>
                  {t("community")}
                </NavLink>
              </li>
            )}
          </ul>
          <FuelPriceBadge className="ml-auto lg:ml-2 xl:ml-6" />
          <WeatherBadge />
          <AccountLink placement="header" />
          <MobileMenu />
        </BusinessSwitch>
      </nav>
    </HeaderShell>
  );
}

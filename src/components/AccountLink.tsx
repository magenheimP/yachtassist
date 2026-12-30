"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useProfilePreview } from "@/lib/profilePreview";
import { TRIAL } from "@/lib/trial";

// "Sign up", or "My profile" once this browser has a profile (trial version,
// see src/lib/profilePreview.ts). In the header from sm up; phones have no room
// there, so it's in the menu (MobileMenu).
export function AccountLink({
  placement,
  onClick,
}: {
  placement: "header" | "menu";
  onClick?: () => void;
}) {
  const t = useTranslations("Nav");
  const preview = useProfilePreview();
  const profile = preview?.profile ?? preview?.business;
  if (!TRIAL) return null;

  const layout =
    placement === "header"
      ? "hidden min-h-11 shrink-0 text-sm sm:flex"
      : "mt-3 flex min-h-12 sm:hidden";
  const base =
    "items-center justify-center gap-2.5 rounded-full font-semibold whitespace-nowrap transition-colors";

  if (!profile) {
    return (
      <Link
        href="/sign-up"
        onClick={onClick}
        className={`${layout} ${base} bg-cyan-400 px-5 text-navy-900 hover:bg-cyan-300 on-photo:bg-cyan-400 on-photo:text-navy-900 on-photo:hover:bg-cyan-300`}
      >
        {t("signUp")}
      </Link>
    );
  }

  return (
    <Link
      href="/profile"
      onClick={onClick}
      className={`${layout} ${base} border border-border-soft pr-4 pl-1.5 text-ink hover:border-cyan-300 hover:bg-cyan-50 on-photo:border-white/25 on-photo:text-white on-photo:hover:bg-white/10`}
    >
      <span
        aria-hidden
        className="flex h-8 w-8 items-center justify-center rounded-full bg-cyan-400 text-sm text-navy-900 uppercase"
      >
        {Array.from(profile.name.trim())[0] ?? "•"}
      </span>
      {t("myProfile")}
    </Link>
  );
}

"use client";

import { useEffect, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { unansweredRequests } from "@/lib/business";
import { setCaptainView, useBusinessView } from "@/lib/businessView";
import { logOut } from "@/lib/profilePreview";

// The simple site for a signed-in contractor or port agent (src/lib/businessView.ts).

export const REQUESTS_ID = "requests";

// Shows `business` to them and `children` to everyone else.
export function BusinessSwitch({
  business,
  children,
}: {
  business: ReactNode;
  children: ReactNode;
}) {
  return useBusinessView() ? business : children;
}

// The home page is for captains; a business goes straight to its own page.
export function BusinessHomeRedirect() {
  const router = useRouter();
  const signedIn = Boolean(useBusinessView());
  useEffect(() => {
    if (signedIn) router.replace("/profile");
  }, [signedIn, router]);
  return null;
}

export function openRequests() {
  document.getElementById(REQUESTS_ID)?.setAttribute("open", "");
}

const button =
  "flex min-h-11 shrink-0 items-center gap-2 rounded-full text-sm font-semibold whitespace-nowrap text-white transition-colors hover:bg-white/10";

// Requests and profile are one page; the first link opens the requests on it. Phones
// have room for the initial only; there, Log out is at the bottom of the profile.
export function BusinessHeader({ weather }: { weather: ReactNode }) {
  const t = useTranslations("Nav");
  const pathname = usePathname();
  const view = useBusinessView();
  if (!view) return null;
  const waiting = unansweredRequests(view.requests).length;

  return (
    <div className="ml-auto flex items-center gap-1.5 sm:gap-3">
      <Link
        href={`/profile#${REQUESTS_ID}`}
        onClick={openRequests}
        className={`${button} px-3 sm:px-4`}
      >
        {t("quoteRequests")}
        {waiting > 0 && (
          <span
            aria-label={t("waiting", { count: waiting })}
            className="flex h-6 min-w-6 items-center justify-center rounded-full bg-cyan-400 px-1.5 text-xs text-navy-900"
          >
            {waiting}
          </span>
        )}
      </Link>
      {weather}
      <Link
        href="/profile"
        aria-label={t("myProfile")}
        aria-current={pathname === "/profile" ? "page" : undefined}
        className={`${button} border border-white/25 p-1.5 sm:pr-4`}
      >
        <span
          aria-hidden
          className="flex h-8 w-8 items-center justify-center rounded-full bg-cyan-400 text-navy-900 uppercase"
        >
          {Array.from(view.business.name.trim())[0] ?? "•"}
        </span>
        <span className="max-sm:hidden">{t("myProfile")}</span>
      </Link>
      <button
        type="button"
        onClick={logOut}
        className={`${button} px-4 max-sm:hidden`}
      >
        {t("logOut")}
      </button>
    </div>
  );
}

export function BusinessFooter() {
  const t = useTranslations("Footer");
  const nav = useTranslations("Nav");
  const link =
    "flex min-h-11 items-center transition-colors hover:text-cyan-300";
  return (
    <footer className="mt-auto border-t border-white/15 bg-navy-900/90 text-sm text-white/70">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-x-8 px-6 py-6">
        <Link href="/" onClick={() => setCaptainView(true)} className={link}>
          {t("captainView")}
        </Link>
        <Link href="/contact" className={link}>
          {nav("contact")}
        </Link>
      </div>
    </footer>
  );
}

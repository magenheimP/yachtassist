"use client";

import { usePathname } from "@/i18n/navigation";

// The sticky site header. It sits over the photo on every page, so data-on-photo
// gives its contents light text through the `on-photo:` variant (see globals.css).
// On the home page it is fully transparent; elsewhere the page scrolls under it, so
// it's dark. `strip` is the row under it on phones; it scrolls away with the page,
// so the header that stays takes little of the screen.
export function HeaderShell({
  strip,
  children,
}: {
  strip: React.ReactNode;
  children: React.ReactNode;
}) {
  const isHome = usePathname() === "/";

  return (
    <>
      <header
        data-on-photo
        className={`sticky top-0 z-40 border-b ${
          isHome
            ? "border-transparent"
            : "border-white/15 bg-navy-900/90 backdrop-blur"
        }`}
      >
        {children}
      </header>
      <div data-on-photo className="relative z-30">
        {strip}
      </div>
    </>
  );
}

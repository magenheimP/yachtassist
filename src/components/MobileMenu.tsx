"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { AccountLink } from "@/components/AccountLink";
import { SoonPill } from "@/components/HubTabs";
import {
  HEADER_MENUS,
  useHeaderMenuItems,
  type HeaderMenuKey,
} from "@/lib/headerMenus";
import { ChevronDownIcon, CloseIcon, MenuIcon } from "@/components/icons";
import { TRIAL } from "@/lib/trial";

// Header navigation below lg (phones, tablets): a menu button that opens a
// panel under the header with the same top-level items as the desktop header.
// They expand in place, one at a time (collapsed each time the
// menu opens). Closes on picking a link, Escape, focus leaving, or tapping
// outside. The panel positions against the sticky header (HeaderShell) and
// scrolls if it's taller than the screen.
export function MobileMenu() {
  const nav = useTranslations("Nav");
  const hub = useTranslations("Hub");
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [expandedMenu, setExpandedMenu] = useState<HeaderMenuKey | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const items = useHeaderMenuItems();

  useEffect(() => {
    if (!open) return;
    function handlePointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  const item = (active: boolean) =>
    `flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-[15px] font-medium transition-colors ${
      active
        ? "bg-surface-alt text-cyan-700 on-photo:bg-white/10 on-photo:text-cyan-300"
        : "text-ink hover:bg-surface-alt on-photo:text-white on-photo:hover:bg-white/10"
    }`;

  return (
    <div
      ref={rootRef}
      className="lg:hidden"
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          buttonRef.current?.focus();
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={open ? nav("closeMenu") : nav("menu")}
        onClick={() => {
          setOpen((o) => !o);
          setExpandedMenu(null);
        }}
        className="-mr-2 flex h-11 w-11 items-center justify-center rounded-xl text-ink transition-colors hover:bg-surface-alt on-photo:text-white on-photo:hover:bg-white/10"
      >
        {open ? (
          <CloseIcon className="h-6 w-6" />
        ) : (
          <MenuIcon className="h-6 w-6" />
        )}
      </button>
      <div
        id={menuId}
        hidden={!open}
        // 100% is the header's height here, so the panel never runs past the
        // bottom of the screen.
        className="absolute inset-x-0 top-full max-h-[calc(100dvh-100%)] overflow-y-auto border-b border-border-soft bg-white shadow-xl shadow-navy-900/10 on-photo:border-white/15 on-photo:bg-navy-900/90 on-photo:backdrop-blur-xl"
      >
        <div className="mx-auto max-w-3xl px-4 py-4 sm:px-8">
          <ul>
            {HEADER_MENUS.map((menu) => {
              const expanded = expandedMenu === menu;
              const current = items[menu].some(({ href }) => href === pathname);
              return (
                <li key={menu}>
                  <button
                    type="button"
                    aria-expanded={expanded}
                    aria-controls={`${menuId}-${menu}`}
                    onClick={() => setExpandedMenu(expanded ? null : menu)}
                    className={`${item(current)} w-full text-left`}
                  >
                    {nav(menu)}
                    <ChevronDownIcon
                      className={`ml-auto h-4 w-4 shrink-0 transition-transform ${expanded ? "rotate-180" : ""}`}
                    />
                  </button>
                  <ul
                    id={`${menuId}-${menu}`}
                    hidden={!expanded}
                    className="mb-1 ml-3 border-l border-border-soft pl-2 on-photo:border-white/15"
                  >
                    {items[menu].map(({ href, label, icon: Icon, soon }) => {
                      const active = pathname === href;
                      return (
                        <li key={href}>
                          <Link
                            href={href}
                            aria-current={active ? "page" : undefined}
                            onClick={() => setOpen(false)}
                            className={item(active)}
                          >
                            <Icon className="h-5 w-5 shrink-0 text-cyan-600 on-photo:text-cyan-300" />
                            <span className="min-w-0">{label}</span>
                            {soon && <SoonPill label={hub("soon")} />}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </li>
              );
            })}
            {!TRIAL && (
              <li>
                <Link
                  href="/community"
                  aria-current={pathname === "/community" ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className={item(pathname === "/community")}
                >
                  {nav("community")}
                </Link>
              </li>
            )}
          </ul>
          <AccountLink placement="menu" onClick={() => setOpen(false)} />
        </div>
      </div>
    </div>
  );
}

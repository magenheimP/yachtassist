"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { SoonPill } from "@/components/HubTabs";
import { useHeaderMenuItems, type HeaderMenuKey } from "@/lib/headerMenus";
import { ChevronDownIcon } from "@/components/icons";

// One of the header's dropdowns (Guide, Services, Community), from lg up; below that,
// MobileMenu lists the same items. Click to open; closes on outside click,
// Escape, focus leaving, or picking an item.
export function HeaderMenu({
  menu,
  triggerClassName,
}: {
  menu: HeaderMenuKey;
  triggerClassName?: string;
}) {
  const nav = useTranslations("Nav");
  const t = useTranslations("Hub");
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const items = useHeaderMenuItems()[menu];
  const inMenu = items.some((item) => item.href === pathname);

  useEffect(() => {
    if (!open) return;
    function handlePointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  return (
    <div
      ref={rootRef}
      className="relative"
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
        onClick={() => setOpen((o) => !o)}
        className={`flex items-center gap-1 ${open || inMenu ? "text-cyan-700 on-photo:text-cyan-300" : ""} ${triggerClassName ?? ""}`}
      >
        {nav(menu)}
        <ChevronDownIcon
          className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      <div
        id={menuId}
        hidden={!open}
        className="absolute top-full left-0 z-50 mt-5 w-80 rounded-2xl border border-border-soft bg-white p-2 shadow-xl shadow-navy-900/10 on-photo:border-white/15 on-photo:bg-navy-900/75 on-photo:shadow-black/30 on-photo:backdrop-blur-xl"
      >
        <ul>
          {items.map((item) => {
            const active = pathname === item.href;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className={`group flex items-start gap-3 rounded-xl p-3 transition-colors hover:bg-surface-alt on-photo:hover:bg-white/10 ${
                    active ? "bg-surface-alt on-photo:bg-white/10" : ""
                  }`}
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cyan-50 text-cyan-600 on-photo:bg-white/10 on-photo:text-cyan-300">
                    <item.icon className="h-4 w-4" />
                  </span>
                  <span>
                    {/* Same type as the header links: small, uppercase, tracked. */}
                    <span
                      className={`flex items-center gap-2 text-[13px] font-medium tracking-[0.08em] uppercase transition-colors group-hover:text-cyan-700 on-photo:group-hover:text-cyan-300 ${
                        active
                          ? "text-cyan-700 on-photo:text-cyan-300"
                          : "text-ink on-photo:text-white"
                      }`}
                    >
                      {item.label}
                      {item.soon && <SoonPill label={t("soon")} />}
                    </span>
                    <span className="mt-1 block text-xs leading-snug font-normal text-ink-soft on-photo:text-white/60">
                      {item.description}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

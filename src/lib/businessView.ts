"use client";

import { useSyncExternalStore } from "react";
import { usePathname } from "@/i18n/navigation";
import { useProfilePreview } from "@/lib/profilePreview";

// A signed-in contractor or port agent gets a simpler site: their own page, with a
// short header and footer (BusinessHeader, BusinessFooter) instead of the menus
// for captains. Other pages still open from a link. "See the site as captains do"
// switches to the full site in this tab, until they go back to their profile.
const KEY = "yachtassist-captain-view";
const listeners = new Set<() => void>();
let current: boolean | null = null;

function read(): boolean {
  if (current === null) {
    try {
      current = sessionStorage.getItem(KEY) === "on";
    } catch {
      current = false;
    }
  }
  return current;
}

export function setCaptainView(on: boolean) {
  if (read() === on) return;
  current = on;
  try {
    if (on) sessionStorage.setItem(KEY, "on");
    else sessionStorage.removeItem(KEY);
  } catch {
    // Kept until the page is reloaded.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

// The signed-in business and its requests while it has the simple site, else null
// (also on the server and while the page starts).
export function useBusinessView() {
  const preview = useProfilePreview();
  const captainView = useSyncExternalStore(subscribe, read, () => false);
  const pathname = usePathname();
  if (!preview?.business || (captainView && pathname !== "/profile"))
    return null;
  return { business: preview.business, requests: preview.requests };
}

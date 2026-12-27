"use client";

import { useSyncExternalStore } from "react";
import type { BoatType } from "@/lib/signupOptions";
import type { VignetteUse } from "@/lib/vignette";

// TRIAL VERSION of the captain's profile. There are no accounts yet (Phase 2),
// so the profile and the saved contractors live only in this browser's
// localStorage: no password, nothing sent to the server. Replace this file with
// real, signed-in data when accounts exist; the components only use the
// functions exported here.

export type Yacht = {
  id: string;
  name: string;
  type: BoatType | "";
  length: string;
  flag: string;
  use: VignetteUse | "";
  photo: string;
};

export type Profile = {
  name: string;
  country: string;
  about: string;
  email: string;
  phone: string;
  experience: string;
  languages: string;
  photo: string;
  yachts: Yacht[];
};

// What the page sees: nothing at all unless someone is signed in. `saved` holds
// contractor keys (src/lib/contractors.ts).
type Preview = { profile: Profile | null; saved: string[] };
// What the browser keeps, also after logging out.
type Stored = Preview & { signedIn: boolean };

const STORAGE_KEY = "yachtassist-profile-preview";
const SIGNED_OUT: Preview = { profile: null, saved: [] };
const EMPTY: Stored = { ...SIGNED_OUT, signedIn: false };

export function newYacht(): Yacht {
  return {
    id: crypto.randomUUID(),
    name: "",
    type: "",
    length: "",
    flag: "",
    use: "",
    photo: "",
  };
}

export function newProfile(details: Partial<Profile> = {}): Profile {
  return {
    name: "",
    country: "",
    about: "",
    email: "",
    phone: "",
    experience: "",
    languages: "",
    photo: "",
    yachts: [],
    ...details,
  };
}

const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cached: Stored = EMPTY;

function read(): Stored {
  let raw: string | null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    return EMPTY;
  }
  // The same object until the stored text changes, as useSyncExternalStore needs.
  if (raw === cachedRaw) return cached;
  cachedRaw = raw;
  try {
    const data = JSON.parse(raw ?? "{}");
    cached = {
      profile: data.profile ? newProfile(data.profile) : null,
      saved: Array.isArray(data.saved) ? data.saved : [],
      signedIn: Boolean(data.profile && data.signedIn),
    };
  } catch {
    cached = EMPTY;
  }
  return cached;
}

// False when the browser refuses, e.g. photos over its storage limit.
function write(next: Stored): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    return false;
  }
  listeners.forEach((listener) => listener());
  return true;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

// Null on the server and while the page starts, before the browser is read.
export function useProfilePreview(): Preview | null {
  const stored = useSyncExternalStore<Stored | null>(
    subscribe,
    read,
    () => null,
  );
  return stored && !stored.signedIn ? SIGNED_OUT : stored;
}

const sameEmail = (a: string, b: string) =>
  a.trim().toLowerCase() === b.trim().toLowerCase();

// The browser keeps one profile: a new email replaces the earlier one.
export function signUpCaptain(details: {
  email: string;
  country: string;
}): "ok" | "exists" | "failed" {
  const stored = read();
  if (stored.profile && sameEmail(stored.profile.email, details.email))
    return "exists";
  const ok = write({
    profile: newProfile(details),
    // A contractor saved just before signing up comes along.
    saved: stored.profile ? [] : stored.saved,
    signedIn: true,
  });
  return ok ? "ok" : "failed";
}

export function logIn(email: string) {
  const stored = read();
  if (!stored.profile || !sameEmail(stored.profile.email, email)) return false;
  return write({ ...stored, signedIn: true });
}

export function logOut() {
  return write({ ...read(), signedIn: false });
}

export function saveProfile(profile: Profile) {
  return write({ ...read(), profile });
}

// For someone not signed in yet: kept until they are.
export function addSavedContractor(key: string) {
  const current = read();
  if (current.saved.includes(key)) return true;
  return write({ ...current, saved: [...current.saved, key] });
}

export function toggleSavedContractor(key: string) {
  const current = read();
  return write({
    ...current,
    saved: current.saved.includes(key)
      ? current.saved.filter((item) => item !== key)
      : [...current.saved, key],
  });
}

export function deleteProfile() {
  return write(EMPTY);
}

"use client";

import { useSyncExternalStore } from "react";
import { SAMPLE_OFFERS } from "@/content/sampleOffers";
import {
  hasFullListing,
  isInCategory,
  type Business,
  type QuoteCategory,
  type QuoteOffer,
  type QuoteRequest,
} from "@/lib/business";
import type { CoastTown } from "@/lib/coastTowns";
import { CONTRACTOR_CATEGORIES } from "@/lib/contractors";
import type { BoatType } from "@/lib/signupOptions";
import { TRIAL } from "@/lib/trial";
import type { VignetteUse } from "@/lib/vignette";

// TRIAL VERSION of accounts. There are none yet (Phase 2), so one captain, one
// business (contractor or port agent) and the quote requests between them live
// only in this browser's localStorage: no password, no payment, nothing sent to
// the server. Replace this file with real, signed-in data when accounts exist;
// the components only use the functions exported here.

export type Yacht = {
  id: string;
  name: string;
  make: string;
  model: string;
  type: BoatType | "";
  length: string;
  flag: string;
  use: VignetteUse | "";
  photo: string;
};

export type Profile = {
  name: string;
  country: string;
  // Where they are now: "away" is outside Montenegro, "" not said.
  town: CoastTown | "away" | "";
  about: string;
  email: string;
  phone: string;
  languages: string;
  photo: string;
  yachts: Yacht[];
};

// What the page sees. `profile` or `business` is whoever is signed in (one at a
// time). `saved` holds the captain's contractor keys (src/lib/contractors.ts).
type Preview = {
  profile: Profile | null;
  saved: string[];
  business: Business | null;
  // The business as visitors see it: once it has a name and unless it was taken
  // off the site, whoever is signed in.
  listing: Business | null;
  requests: QuoteRequest[];
};
// What the browser keeps, also after logging out.
type Stored = {
  profile: Profile | null;
  saved: string[];
  business: Business | null;
  requests: QuoteRequest[];
  session: "captain" | "business" | null;
};

const STORAGE_KEY = "yachtassist-profile-preview";
const EMPTY: Stored = {
  profile: null,
  saved: [],
  business: null,
  requests: [],
  session: null,
};

export function newYacht(): Yacht {
  return {
    id: crypto.randomUUID(),
    name: "",
    make: "",
    model: "",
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
    town: "",
    about: "",
    email: "",
    phone: "",
    languages: "",
    photo: "",
    ...details,
    // Yachts saved before make and model existed don't have them.
    yachts: (details.yachts ?? []).map((yacht) => ({
      ...newYacht(),
      ...yacht,
    })),
  };
}

function newBusiness(details: Partial<Business>): Business {
  return {
    kind: "contractor",
    form: "",
    name: "",
    email: "",
    phone: "",
    whatsapp: false,
    website: "",
    categories: [],
    areas: [],
    about: "",
    brands: "",
    languages: "",
    urgent: false,
    logo: "",
    photos: [],
    verified: false,
    hidden: false,
    paid: false,
    after2027: false,
    ...details,
  };
}

const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cached: Stored = EMPTY;

// Drops categories removed from the site since the browser stored them.
const isCategory = (category: string) =>
  (CONTRACTOR_CATEGORIES as readonly string[]).includes(category);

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
      business: data.business
        ? // `approved` is from when only approved businesses were on the site.
          newBusiness({
            verified: data.business.approved,
            ...data.business,
            categories: (data.business.categories ?? []).filter(isCategory),
          })
        : null,
      requests: Array.isArray(data.requests)
        ? data.requests
            .filter(
              ({ category }: QuoteRequest) =>
                category === "portAgents" || isCategory(category),
            )
            // `offer` is from when a request could have only one.
            .map(
              ({
                offer,
                ...request
              }: QuoteRequest & { offer?: QuoteOffer }) => ({
                ...request,
                offers:
                  request.offers ?? (offer ? [{ ...offer, id: "own" }] : []),
              }),
            )
        : [],
      // `signedIn` is from before businesses could sign up.
      session:
        data.session ?? (data.profile && data.signedIn ? "captain" : null),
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
  // Outside the trial, ignore whatever an earlier visit left in the browser.
  if (!stored || !TRIAL) return null;
  const { profile, saved, business, requests, session } = stored;
  const captain = session === "captain" ? profile : null;
  return {
    profile: captain,
    saved: captain ? saved : [],
    business: session === "business" ? business : null,
    listing: business?.name && !business.hidden ? business : null,
    requests: session ? requests : [],
  };
}

// The browser's business whoever is signed in, for the control panel. Undefined
// while the page starts.
export function useStoredBusiness(): Business | null | undefined {
  return useSyncExternalStore(
    subscribe,
    () => read().business,
    () => undefined,
  );
}

// Every request in this browser, for the control panel.
export function useStoredRequests(): QuoteRequest[] {
  return useSyncExternalStore(
    subscribe,
    () => read().requests,
    () => EMPTY.requests,
  );
}

const sameEmail = (a: string, b: string) =>
  a.trim().toLowerCase() === b.trim().toLowerCase();

const emailTaken = ({ profile, business }: Stored, email: string) =>
  [profile, business].some(
    (account) => account && sameEmail(account.email, email),
  );

type SignUpResult = "ok" | "exists" | "failed";

// The browser keeps one captain and one business: a new email replaces the
// earlier one of the same kind.
export function signUpCaptain(details: {
  email: string;
  country: string;
}): SignUpResult {
  const stored = read();
  if (emailTaken(stored, details.email)) return "exists";
  const ok = write({
    ...stored,
    profile: newProfile(details),
    // A contractor saved just before signing up comes along.
    saved: stored.profile ? [] : stored.saved,
    requests: [],
    session: "captain",
  });
  return ok ? "ok" : "failed";
}

export function signUpBusiness(email: string): SignUpResult {
  const stored = read();
  if (emailTaken(stored, email)) return "exists";
  const ok = write({
    ...stored,
    business: newBusiness({ email }),
    // They went to the earlier business, not this one.
    requests: stored.requests.map((request) => ({
      ...request,
      delivered: false,
    })),
    session: "business",
  });
  return ok ? "ok" : "failed";
}

export function logIn(email: string) {
  const stored = read();
  if (stored.profile && sameEmail(stored.profile.email, email))
    return write({ ...stored, session: "captain" });
  if (stored.business && sameEmail(stored.business.email, email))
    return write({ ...stored, session: "business" });
  return false;
}

export function logOut() {
  return write({ ...read(), session: null });
}

// A new name, kind, form or category loses the Verified mark until checked again.
export function saveBusiness(next: Business) {
  const stored = read();
  const before = stored.business;
  const sameIdentity =
    before?.name === next.name &&
    before.kind === next.kind &&
    // Profiles from before this question can answer it and keep the mark.
    (before.form === "" || before.form === next.form) &&
    [...before.categories].sort().join() === [...next.categories].sort().join();
  return write({
    ...stored,
    business: { ...next, verified: next.verified && sameIdentity },
  });
}

// Stands in for the admin (verifying, taking off the site) and for payment.
export function setBusinessStatus(
  status: Partial<Pick<Business, "verified" | "hidden" | "paid" | "after2027">>,
) {
  const stored = read();
  if (!stored.business) return false;
  return write({ ...stored, business: { ...stored.business, ...status } });
}

export function deleteBusiness() {
  return write({ ...read(), business: null, session: null });
}

// Reaches only businesses with a full listing in the category, and only Verified
// ones if the captain asked for that. Returns
// the name of the one that got it (null: nobody), or false if it wasn't saved.
export function sendQuoteRequest(
  request: Omit<
    QuoteRequest,
    "id" | "sentAt" | "delivered" | "offers" | "chosen"
  > & {
    category: QuoteCategory;
  },
): string | null | false {
  const stored = read();
  const { business } = stored;
  const receiver =
    business &&
    hasFullListing(business) &&
    isInCategory(business, request.category) &&
    (business.verified || !request.verifiedOnly)
      ? business
      : null;
  const ok = write({
    ...stored,
    requests: [
      {
        ...request,
        id: crypto.randomUUID(),
        sentAt: new Date().toISOString(),
        delivered: receiver !== null,
        offers: [],
      },
      ...stored.requests,
    ],
  });
  return ok && (receiver?.name ?? null);
}

export function sendOffer(id: string, price: string, text: string) {
  const stored = read();
  const { business } = stored;
  if (!business) return false;
  const { name: from, verified, phone, email } = business;
  return changeRequest(id, ({ offers }) => ({
    offers: [
      ...offers,
      { id: crypto.randomUUID(), from, verified, phone, email, price, text },
    ],
  }));
}

function changeRequest(
  id: string,
  change: (request: QuoteRequest) => Partial<QuoteRequest>,
) {
  const stored = read();
  return write({
    ...stored,
    requests: stored.requests.map((request) =>
      // Once the captain has chosen, the job is closed.
      request.id === id && !request.chosen
        ? { ...request, ...change(request) }
        : request,
    ),
  });
}

// The captain agreed to this offer. On the real site this also tells the business
// that got the job, the others who sent offers, and the partner's control panel.
export function chooseOffer(requestId: string, offerId: string) {
  return changeRequest(requestId, () => ({
    chosen: { offerId, at: new Date().toISOString() },
  }));
}

export function addSampleOffers(requestId: string) {
  return changeRequest(requestId, ({ offers }) => ({
    offers: [...offers, ...SAMPLE_OFFERS],
  }));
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
  return write({
    ...read(),
    profile: null,
    saved: [],
    requests: [],
    session: null,
  });
}

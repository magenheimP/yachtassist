import type { ContractorCategory } from "@/lib/contractors";

// A contractor's or port agent's own profile, and captains' quote requests.
// The rules (the partner's, December 2026):
// - Everyone who signs up is on the site right away.
// - Verified is a mark only: the partner has called and checked them.
// - Quote requests and the full profile are for those who pay, verified or not.
//   Everyone else is listed with name and contact only.
// - A captain can send a request to Verified businesses only.
// - Until the end of 2027 the site is free, so everyone gets all of it.
// - The partner can take anyone off the site (`hidden`).

export const BUSINESS_KINDS = ["contractor", "agent"] as const;
export type BusinessKind = (typeof BUSINESS_KINDS)[number];

// Plenty of them work alone, without a company (yacht cleaners, divers).
export const BUSINESS_FORMS = ["individual", "company"] as const;
export type BusinessForm = (typeof BUSINESS_FORMS)[number];

// Place names, the same in every language.
export const AREAS = ["Tivat", "Kotor", "Herceg Novi", "Budva", "Bar"] as const;
export type Area = (typeof AREAS)[number];

export const MAX_WORK_PHOTOS = 6;
export const MAX_REQUEST_PHOTOS = 3;

export type Business = {
  kind: BusinessKind;
  form: BusinessForm | ""; // Empty until they say.
  name: string;
  email: string;
  phone: string;
  whatsapp: boolean;
  website: string;
  categories: ContractorCategory[]; // Empty for port agents.
  areas: Area[];
  about: string;
  brands: string;
  languages: string;
  urgent: boolean;
  logo: string;
  photos: string[];
  verified: boolean;
  hidden: boolean;
  paid: boolean;
  // Trial only: shows how it works from 2028. The real site goes by the date.
  after2027: boolean;
};

// The full profile and the quote requests, as opposed to name and contact.
export function hasFullListing({ hidden, paid, after2027 }: Business) {
  return !hidden && (!after2027 || paid);
}

// Port agents have a page of their own instead of a contractor category.
export type QuoteCategory = ContractorCategory | "portAgents";

export const QUOTE_TIMES = ["asap", "thisWeek", "flexible"] as const;
export type QuoteTime = (typeof QUOTE_TIMES)[number];

export type QuoteOffer = {
  id: string;
  from: string;
  verified?: boolean;
  phone: string;
  email: string;
  price: string;
  text: string;
  // The same in English, for the captain.
  translation?: { price: string; text: string };
  sample?: boolean; // Made up, for the trial (src/content/sampleOffers.ts).
};

export type QuoteRequest = {
  id: string;
  sentAt: string;
  category: QuoteCategory;
  problem: string;
  // The problem in Montenegrin, for the business. The real site fills it in with a
  // translation service; until then only the example has it.
  translation?: string;
  place: string;
  time: QuoteTime;
  photos: string[];
  yacht: string;
  // The captain wants it to go to Verified businesses only.
  verifiedOnly?: boolean;
  captain: { name: string; email: string; phone: string };
  // Whether a business with a full listing in the category was there to receive it.
  delivered: boolean;
  offers: QuoteOffer[];
  // The offer the captain agreed to, which closes the job for everyone else.
  chosen?: { offerId: string; at: string };
};

export function isInCategory(business: Business, category: QuoteCategory) {
  return category === "portAgents"
    ? business.kind === "agent"
    : business.kind === "contractor" && business.categories.includes(category);
}

// "example.com" and "https://example.com" both work; anything else is dropped.
export function cleanWebsite(value: string) {
  const text = value.trim();
  if (!text) return "";
  try {
    const url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
    return url.hostname.includes(".") ? url.href : "";
  } catch {
    return "";
  }
}

// Open jobs a business hasn't sent an offer for (sample offers aren't its own).
export const unansweredRequests = (requests: QuoteRequest[]) =>
  requests.filter(
    ({ delivered, offers, chosen }) =>
      delivered && !chosen && !offers.some(({ sample }) => !sample),
  );

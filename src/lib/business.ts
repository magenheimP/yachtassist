import type { ContractorCategory } from "@/lib/contractors";

// A contractor's or port agent's own profile, and captains' quote requests.
// The rules (the partner's, December 2026):
// - Nobody is on the site until the partner has called and approved them.
// - Approved: Verified, with name and contact only.
// - Approved and paid: the full profile, on top of the category, and captains'
//   quote requests for that category.
// - When the payment runs out, back to name and contact.

export const BUSINESS_KINDS = ["contractor", "agent"] as const;
export type BusinessKind = (typeof BUSINESS_KINDS)[number];

// Place names, the same in every language.
export const AREAS = ["Tivat", "Kotor", "Herceg Novi", "Budva", "Bar"] as const;
export type Area = (typeof AREAS)[number];

export const MAX_WORK_PHOTOS = 6;
export const MAX_REQUEST_PHOTOS = 3;

export type Business = {
  kind: BusinessKind;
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
  approved: boolean;
  paid: boolean;
};

// Port agents have a page of their own instead of a contractor category.
export type QuoteCategory = ContractorCategory | "portAgents";

export const QUOTE_TIMES = ["asap", "thisWeek", "flexible"] as const;
export type QuoteTime = (typeof QUOTE_TIMES)[number];

export type QuoteRequest = {
  id: string;
  sentAt: string;
  category: QuoteCategory;
  problem: string;
  place: string;
  time: QuoteTime;
  photos: string[];
  yacht: string;
  captain: { name: string; email: string; phone: string };
  // Whether a paid profile in the category was there to receive it.
  delivered: boolean;
  offer?: {
    from: string;
    phone: string;
    email: string;
    price: string;
    text: string;
  };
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

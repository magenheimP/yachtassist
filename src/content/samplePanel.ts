import type {
  Area,
  Business,
  BusinessKind,
  QuoteCategory,
} from "@/lib/business";
import type { ContractorCategory } from "@/lib/contractors";

// TRIAL VERSION of the partner's control panel: every number, business and
// captain here is made up, so the page shows how it will work. Replace with real
// data (accounts, quote requests, visitor statistics) behind the admin login.

export type PanelStatus = "unverified" | "verified" | "hidden";

export type PanelBusiness = {
  id: string;
  name: string;
  kind: BusinessKind;
  form: Business["form"];
  categories: ContractorCategory[];
  areas: Area[];
  phone: string;
  email: string;
  about: string;
  // Null for the business signed up in this browser: its date isn't kept.
  joinedDaysAgo: number | null;
  status: PanelStatus;
  offers: number; // Last 30 days.
  jobs: number; // Offers a captain chose, since the business signed up.
  lastSeenDaysAgo: number | null;
};

const demo = (
  number: number,
  name: string,
  details: Partial<PanelBusiness>,
): PanelBusiness => ({
  id: `demo-${number}`,
  name,
  kind: "contractor",
  form: "company",
  categories: [],
  areas: ["Tivat"],
  phone: `+382 00 000 0${String(number).padStart(2, "0")}`,
  email: `demo${number}@example.com`,
  about: "",
  joinedDaysAgo: 30,
  status: "verified",
  offers: 0,
  jobs: 0,
  lastSeenDaysAgo: 1,
  ...details,
});

export const SAMPLE_BUSINESSES: PanelBusiness[] = [
  demo(1, "Demo Cooling", {
    categories: ["airConditioning"],
    areas: ["Tivat", "Kotor"],
    about: "Marine air conditioning and refrigeration, service and repair.",
    joinedDaysAgo: 6,
    status: "unverified",
    offers: 3,
  }),
  demo(2, "Demo Yacht Care", {
    form: "individual",
    categories: ["guardinage", "cleaning"],
    areas: ["Herceg Novi"],
    about: "Winter care, weekly checks and cleaning.",
    joinedDaysAgo: 3,
    status: "unverified",
    offers: 2,
  }),
  demo(3, "Demo Bar Agency", {
    kind: "agent",
    areas: ["Bar"],
    about: "Clearance and berths in Bar.",
    joinedDaysAgo: 1,
    status: "unverified",
    lastSeenDaysAgo: 0,
  }),
  demo(4, "Demo Diesel Service", {
    categories: ["engines"],
    joinedDaysAgo: 74,
    offers: 9,
    jobs: 12,
    lastSeenDaysAgo: 0,
  }),
  demo(5, "Demo Marine Engines", {
    categories: ["engines", "electrical"],
    areas: ["Kotor"],
    joinedDaysAgo: 61,
    offers: 8,
    jobs: 8,
  }),
  demo(6, "Demo Electronics", {
    categories: ["electrical"],
    joinedDaysAgo: 58,
    offers: 5,
    jobs: 6,
    lastSeenDaysAgo: 2,
  }),
  demo(7, "Demo Sail Loft", {
    categories: ["sailsRigging"],
    areas: ["Herceg Novi"],
    joinedDaysAgo: 49,
    offers: 3,
    jobs: 3,
    lastSeenDaysAgo: 4,
  }),
  demo(8, "Demo Rigging", {
    categories: ["sailsRigging"],
    areas: ["Bar"],
    joinedDaysAgo: 66,
    lastSeenDaysAgo: 41,
  }),
  demo(9, "Demo Yacht Cleaning", {
    categories: ["cleaning"],
    joinedDaysAgo: 37,
    offers: 6,
    jobs: 5,
  }),
  demo(10, "Demo Laundry", {
    categories: ["laundry"],
    areas: ["Tivat", "Budva"],
    joinedDaysAgo: 44,
    offers: 7,
    jobs: 7,
    lastSeenDaysAgo: 0,
  }),
  demo(11, "Demo Cranes", {
    categories: ["cranes"],
    areas: ["Bar"],
    joinedDaysAgo: 52,
    offers: 2,
    jobs: 2,
    lastSeenDaysAgo: 5,
  }),
  demo(12, "Demo Port Agency", {
    kind: "agent",
    joinedDaysAgo: 70,
    offers: 8,
    jobs: 12,
    lastSeenDaysAgo: 0,
  }),
  demo(13, "Demo Adriatic Agents", {
    kind: "agent",
    areas: ["Kotor"],
    joinedDaysAgo: 40,
    offers: 6,
    jobs: 3,
  }),
];

// Quote requests in the last 30 days, and how many got at least one offer.
export const SAMPLE_REQUESTS: {
  category: QuoteCategory;
  sent: number;
  answered: number;
}[] = [
  { category: "engines", sent: 14, answered: 12 },
  { category: "portAgents", sent: 11, answered: 10 },
  { category: "electrical", sent: 9, answered: 7 },
  { category: "laundry", sent: 8, answered: 7 },
  { category: "cleaning", sent: 7, answered: 6 },
  { category: "airConditioning", sent: 6, answered: 3 },
  { category: "paintFiberglass", sent: 5, answered: 0 },
  { category: "sailsRigging", sent: 4, answered: 3 },
  { category: "guardinage", sent: 3, answered: 2 },
  { category: "cranes", sent: 2, answered: 2 },
];

// A job: a captain picked this business's offer.
export type PanelJob = {
  category: QuoteCategory;
  business: string;
  daysAgo: number;
};

// Every business's jobs, spread evenly over its time on the site.
export const SAMPLE_JOBS: PanelJob[] = SAMPLE_BUSINESSES.flatMap(
  ({ name, kind, categories, jobs, joinedDaysAgo }) =>
    Array.from({ length: jobs }, (_, index) => ({
      business: name,
      category: kind === "agent" ? "portAgents" : categories[0],
      daysAgo: Math.floor(((index + 0.5) / jobs) * (joinedDaysAgo ?? 0)),
    })),
);

// The last 12 weeks, oldest first.
export const SAMPLE_WEEKLY_VISITORS = [
  210, 235, 228, 260, 291, 275, 318, 342, 330, 371, 402, 438,
];

// The last four weeks. Sources add up to those weeks' visitors.
export const SAMPLE_SOURCES = [
  { key: "google", count: 812 },
  { key: "direct", count: 394 },
  { key: "social", count: 171 },
  { key: "links", count: 164 },
] as const;

export const SAMPLE_PAGES = [
  { key: "entering", count: 624 },
  { key: "fuel", count: 571 },
  { key: "vignette", count: 498 },
  { key: "contractors", count: 433 },
  { key: "clearanceIn", count: 377 },
  { key: "portAgents", count: 214 },
] as const;

export const SAMPLE_CAPTAINS_JOINED = { thisWeek: 6, weekBefore: 4 };

// Every captain with an account, by country code; null is all other countries.
export const SAMPLE_CAPTAIN_COUNTRIES = [
  { code: "IT", count: 14 },
  { code: "GB", count: 11 },
  { code: "DE", count: 9 },
  { code: "HR", count: 7 },
  { code: "FR", count: 5 },
  { code: "ME", count: 5 },
  { code: null, count: 13 },
];

import type { QuoteOffer } from "@/lib/business";

// TRIAL VERSION: made-up offers a captain can add to a quote request, because one
// browser has at most one business. Remove when real businesses answer.
export const SAMPLE_OFFERS: QuoteOffer[] = [
  {
    id: "sample-1",
    sample: true,
    from: "Demo Marine Service",
    verified: true,
    phone: "+382 00 000 001",
    email: "demo1@example.com",
    price: "350 €, sve uključeno",
    text: "Možemo da dođemo sjutra ujutru.",
    translation: {
      price: "€350, everything included",
      text: "We can come tomorrow morning.",
    },
  },
  {
    id: "sample-2",
    sample: true,
    from: "Demo Yacht Works",
    phone: "+382 00 000 002",
    email: "demo2@example.com",
    price: "60 € po satu",
    text: "Slobodni smo od četvrtka. Prvo bismo pogledali na brodu.",
    translation: {
      price: "€60 per hour",
      text: "We're free from Thursday. We'd like to see it on board first.",
    },
  },
];

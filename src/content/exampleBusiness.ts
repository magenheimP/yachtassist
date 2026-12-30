import type { Business, QuoteRequest } from "@/lib/business";

// The made-up contractor and quote request shown as examples on
// /for-businesses. The page says they're examples; the drawings stand in for the
// photos a real business would add.
const drawing = (background: string, shapes: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="${background}"/>${shapes}</svg>`,
  )}`;

const boatAshore = drawing(
  "#cffafe",
  `<rect y="230" width="400" height="70" fill="#94a3b8"/><path d="M60 130h270l-40 62H110Z" fill="#0a2233"/><path d="M60 130h270l-6 10H66Z" fill="#06b6d4"/><path d="M130 130l22-40h86l30 40Z" fill="#fff"/><path d="M130 192l-22 40M265 192l22 40M150 192v40M245 192v40" stroke="#475569" stroke-width="8"/><path d="M186 192l14 26 14-26Z" fill="#16405c"/>`,
);
const engine = drawing(
  "#e2e8f0",
  `<rect y="236" width="400" height="64" fill="#cbd5e1"/><rect x="110" y="120" width="170" height="106" rx="8" fill="#0f3149"/><rect x="126" y="88" width="138" height="38" rx="6" fill="#0891b2"/><path d="M146 88V70M182 88V70M218 88V70M246 88V70" stroke="#475569" stroke-width="12"/><circle cx="92" cy="176" r="34" fill="#475569"/><circle cx="92" cy="176" r="12" fill="#e2e8f0"/><path d="M280 180h54v26h-54" fill="#64748b"/><path d="M130 226v14M260 226v14" stroke="#475569" stroke-width="14"/>`,
);
const propeller = drawing(
  "#ecfeff",
  `<path d="M0 60h210l40 50v90H0Z" fill="#16405c"/><path d="M250 150h40" stroke="#94a3b8" stroke-width="14"/><g transform="translate(296 150)" fill="#d97706"><ellipse cy="-44" rx="20" ry="42"/><ellipse cy="-44" rx="20" ry="42" transform="rotate(120)"/><ellipse cy="-44" rx="20" ry="42" transform="rotate(240)"/><circle r="16" fill="#92400e"/></g>`,
);
const logo = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#0a2233"/><path d="M12 38c7-6 13-6 20 0s13 6 20 0" fill="none" stroke="#22d3ee" stroke-width="5" stroke-linecap="round"/><path d="M32 12v18M22 30h20" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>`,
)}`;

export const EXAMPLE_BUSINESS: Business = {
  kind: "contractor",
  form: "company",
  name: "Example Marine Service",
  email: "info@example.com",
  phone: "+382 00 000 000",
  whatsapp: true,
  website: "https://example.com",
  categories: ["engines", "electrical"],
  areas: ["Tivat", "Kotor", "Herceg Novi"],
  about:
    "Servicing and repair of diesel engines and generators. We come to the boat, in the water or ashore, and tell you the price before we start.",
  brands: "Volvo Penta, Yanmar, Caterpillar",
  languages: "English, Italian, Montenegrin",
  urgent: true,
  logo,
  photos: [boatAshore, engine, propeller],
  verified: true,
  hidden: false,
  paid: false,
  after2027: false,
};

export const EXAMPLE_REQUEST: QuoteRequest = {
  id: "example",
  sentAt: "2027-06-14T07:40:00Z",
  category: "engines",
  problem:
    "The port engine overheats after ten minutes above 2,000 rpm. I cleaned the sea strainer and changed the impeller, but it's the same. Can you come and look at it?",
  translation:
    "Lijevi motor se pregrijava nakon deset minuta rada iznad 2.000 obrtaja. Očistio sam filter za morsku vodu i zamijenio impeler, ali je isto. Možete li da dođete i pogledate?",
  place: "Tivat",
  time: "thisWeek",
  photos: [engine],
  yacht: "Stella Blu, motor yacht, 18 m",
  captain: {
    name: "Captain Marco",
    email: "marco@example.com",
    phone: "+39 000 000 0000",
  },
  delivered: true,
  offers: [
    {
      id: "example",
      from: "Example Marine Service",
      verified: true,
      phone: "+382 00 000 000",
      email: "info@example.com",
      price: "120 € za dolazak i pregled",
      text: "Dobar dan, kapetane. Možemo da dođemo sjutra u 9. Ako je do izmjenjivača toplote, očistimo ga isti dan.",
      translation: {
        price: "€120 for the visit and inspection",
        text: "Hello captain. We can come tomorrow at 9. If it's the heat exchanger, we'll clean it the same day.",
      },
    },
  ],
};

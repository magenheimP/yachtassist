// Where a captain can say they are now, along the coast from north to south.
// Place names, the same in every language.
export const COAST_TOWNS = [
  "Herceg Novi",
  "Risan",
  "Perast",
  "Kotor",
  "Tivat",
  "Budva",
  "Petrovac",
  "Sutomore",
  "Bar",
  "Ulcinj",
] as const;
export type CoastTown = (typeof COAST_TOWNS)[number];

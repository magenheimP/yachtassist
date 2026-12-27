import { prisma } from "@/lib/prisma";
import type { BoatType, SignUpRole } from "@/lib/signupOptions";

// Early sign-ups, before real accounts exist (Phase 2): an email and whether
// the person is a captain or a contractor. Kept in the newsletter table, which
// already has these columns; `role` is only set for people who came this way.
// Signing up again with the same email updates the earlier entry.
export async function saveSignUp({
  email,
  role,
  country,
  boatType,
}: {
  email: string;
  role: SignUpRole;
  country?: string;
  boatType?: BoatType;
}) {
  // Prisma skips undefined fields, so blanks never erase earlier answers.
  const details = { role, country, boatType };
  await prisma.newsletterSignup.upsert({
    where: { email },
    create: { email, ...details },
    update: details,
  });
}

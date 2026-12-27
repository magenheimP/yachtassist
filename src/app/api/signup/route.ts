import { NextResponse } from "next/server";
import { isValidEmail } from "@/lib/newsletter";
import { saveSignUp } from "@/lib/signup";
import {
  BOAT_TYPES,
  MAX_COUNTRY_LENGTH,
  MAX_EMAIL_LENGTH,
  SIGN_UP_ROLES,
} from "@/lib/signupOptions";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }

  const fields = (
    typeof body === "object" && body !== null ? body : {}
  ) as Record<string, unknown>;
  const text = (key: string) =>
    typeof fields[key] === "string" ? fields[key].trim() : "";

  const role = SIGN_UP_ROLES.find((value) => value === fields.role);
  if (!role) {
    return NextResponse.json({ error: "invalid_role" }, { status: 400 });
  }

  const email = text("email").toLowerCase();
  if (email.length > MAX_EMAIL_LENGTH || !isValidEmail(email)) {
    return NextResponse.json({ error: "invalid_email" }, { status: 400 });
  }

  // Only captains are asked about these, and both are optional.
  const isCaptain = role === "captain";
  const country = isCaptain
    ? text("country").slice(0, MAX_COUNTRY_LENGTH) || undefined
    : undefined;
  const boatType = isCaptain
    ? BOAT_TYPES.find((value) => value === fields.boatType)
    : undefined;

  try {
    await saveSignUp({ email, role, country, boatType });
  } catch (error) {
    console.error("sign-up failed", error);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

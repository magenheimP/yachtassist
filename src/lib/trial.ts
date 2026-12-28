import { notFound } from "next/navigation";

// The switch for features that are only a trial (no accounts or database behind
// them yet): sign up, log in, profiles, Save, Request a quote, Verified, the
// forum and chat, /for-businesses, /control, and Transfers while it has no
// companies. On for the partner's version, off on `dev` and the live site; set in
// next.config.ts. When one of them becomes real, remove its TRIAL checks.
export const TRIAL = process.env.NEXT_PUBLIC_TRIAL_FEATURES === "on";

// For pages that exist only in the trial: a 404 everywhere else.
export function trialOnly() {
  if (!TRIAL) notFound();
}

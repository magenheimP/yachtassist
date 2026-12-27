"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import {
  control,
  fieldLabel,
  SelectField,
} from "@/components/CalculatorParts";
import { AnchorIcon, WrenchIcon } from "@/components/icons";
import {
  BOAT_TYPES,
  MAX_COUNTRY_LENGTH,
  MAX_EMAIL_LENGTH,
  SIGN_UP_ROLES,
  type BoatType,
  type SignUpRole,
} from "@/lib/signupOptions";

const ROLE_ICONS = { captain: AnchorIcon, contractor: WrenchIcon };

type Status = "idle" | "submitting" | "success" | "error";

// Captain or contractor first; the short form appears once one is picked.
// Real accounts don't exist yet, so this only leaves an email (see
// src/lib/signup.ts), and the copy says so.
export function SignUpForm() {
  const t = useTranslations("SignUp");
  const [role, setRole] = useState<SignUpRole | null>(null);
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState("");
  const [boatType, setBoatType] = useState<BoatType | "">("");
  const [status, setStatus] = useState<Status>("idle");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("submitting");
    try {
      const response = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role, email, country, boatType }),
      });
      if (!response.ok) throw new Error("request_failed");
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div
        role="status"
        className="rounded-2xl border border-cyan-300 bg-cyan-50 p-6 sm:p-8"
      >
        <h2 className="text-2xl font-medium tracking-tight text-ink">
          {t("successTitle")}
        </h2>
        <p className="mt-2 leading-relaxed text-ink-soft">
          {t("successText", { email: email.trim() })}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <fieldset>
        <legend className="text-xl font-medium tracking-tight text-ink">
          {t("roleQuestion")}
        </legend>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {SIGN_UP_ROLES.map((value) => {
            const Icon = ROLE_ICONS[value];
            return (
              <label
                key={value}
                className="flex cursor-pointer items-start gap-4 rounded-2xl border border-border-soft bg-white p-5 transition hover:border-cyan-300 has-[:checked]:border-cyan-600 has-[:checked]:bg-cyan-50 has-[:checked]:ring-1 has-[:checked]:ring-cyan-600 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-cyan-500/30 sm:flex-col sm:p-6"
              >
                <input
                  type="radio"
                  name="role"
                  value={value}
                  checked={role === value}
                  onChange={() => setRole(value)}
                  className="sr-only"
                />
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-cyan-400 to-cyan-600 text-white">
                  <Icon className="h-6 w-6" />
                </span>
                <span>
                  <span className="block text-lg font-semibold text-ink">
                    {t(`roles.${value}.title`)}
                  </span>
                  <span className="mt-1 block text-sm leading-relaxed text-ink-soft">
                    {t(`roles.${value}.description`)}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {role && (
        <div className="mt-8 space-y-5 rounded-2xl border border-border-soft bg-white p-5 sm:p-7">
          <div>
            <label htmlFor="sign-up-email" className={fieldLabel}>
              {t("emailLabel")}
            </label>
            <input
              id="sign-up-email"
              type="email"
              required
              autoComplete="email"
              maxLength={MAX_EMAIL_LENGTH}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder={t("emailPlaceholder")}
              className={`${control} mt-2.5`}
            />
          </div>

          {role === "captain" && (
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="sign-up-country" className={fieldLabel}>
                  {t("countryLabel")}
                </label>
                <input
                  id="sign-up-country"
                  type="text"
                  autoComplete="country-name"
                  maxLength={MAX_COUNTRY_LENGTH}
                  value={country}
                  onChange={(event) => setCountry(event.target.value)}
                  className={`${control} mt-2.5`}
                />
              </div>
              <SelectField
                id="sign-up-boat-type"
                label={t("boatTypeLabel")}
                placeholder={t("boatTypePlaceholder")}
                value={boatType}
                onChange={setBoatType}
                options={BOAT_TYPES.map((value) => ({
                  value,
                  label: t(`boatTypes.${value}`),
                }))}
              />
            </div>
          )}

          <button
            type="submit"
            disabled={status === "submitting"}
            className="min-h-12 w-full rounded-full bg-cyan-700 px-8 py-3 font-semibold text-white transition-colors hover:bg-cyan-800 focus-visible:ring-4 focus-visible:ring-cyan-500/40 focus-visible:outline-none disabled:opacity-60 sm:w-auto"
          >
            {status === "submitting" ? t("submitting") : t(`submit.${role}`)}
          </button>
          {status === "error" && (
            <p role="alert" className="text-sm font-medium text-red-700">
              {t("error")}
            </p>
          )}
          <p className="text-sm leading-relaxed text-ink-soft">
            {t("privacyNote")}
          </p>
        </div>
      )}
    </form>
  );
}

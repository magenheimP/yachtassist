"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { control, fieldLabel } from "@/components/CalculatorParts";
import { PasswordField } from "@/components/PasswordField";
import { logIn } from "@/lib/profilePreview";

// Trial version: only looks for a profile with this email in the browser. The
// password is neither checked nor kept (see src/lib/profilePreview.ts).
export function LogInForm() {
  const t = useTranslations("LogIn");
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [failed, setFailed] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (logIn(email)) router.push("/profile");
    else setFailed(true);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-border-soft bg-white p-5 sm:p-7"
    >
      <div>
        <label htmlFor="log-in-email" className={fieldLabel}>
          {t("emailLabel")}
        </label>
        <input
          id="log-in-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className={`${control} mt-2.5`}
        />
      </div>
      <PasswordField id="log-in-password" />
      {failed && (
        <p role="alert" className="text-sm font-medium text-red-700">
          {t("notFound")}
        </p>
      )}
      <button
        type="submit"
        className="min-h-12 w-full rounded-full bg-cyan-700 px-8 font-semibold text-white transition-colors hover:bg-cyan-800 sm:w-auto"
      >
        {t("submit")}
      </button>
      <p className="text-ink-soft">
        {t.rich("noAccount", {
          link: (chunks) => (
            <Link
              href="/sign-up"
              className="font-semibold text-cyan-700 underline decoration-cyan-300 underline-offset-2 hover:text-cyan-600"
            >
              {chunks}
            </Link>
          ),
        })}
      </p>
    </form>
  );
}

"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { BusinessDashboard } from "@/components/BusinessDashboard";
import { SelectField } from "@/components/CalculatorParts";
import { ChevronDownIcon, InfoIcon } from "@/components/icons";
import { ProfileForm } from "@/components/ProfileForm";
import { QuoteRequestCard } from "@/components/QuoteRequestCard";
import { COAST_TOWNS } from "@/lib/coastTowns";
import { CONTRACTORS, type Contractor } from "@/lib/contractors";
import {
  deleteProfile,
  logOut,
  newYacht,
  saveProfile,
  toggleSavedContractor,
  useProfilePreview,
  type Profile,
  type Yacht,
} from "@/lib/profilePreview";

const heading = "text-2xl font-medium tracking-tight text-ink";
const primary =
  "inline-flex min-h-12 items-center rounded-full bg-cyan-700 px-7 font-semibold text-white transition-colors hover:bg-cyan-800";
const outline =
  "inline-flex min-h-11 items-center rounded-full border border-cyan-700 bg-white px-5 text-sm font-semibold text-cyan-700 transition-colors hover:bg-cyan-50";
const textLink =
  "inline-flex min-h-11 items-center font-semibold text-cyan-700 underline decoration-cyan-300 underline-offset-2 hover:text-cyan-600";

// The profile page: the captain's, or BusinessDashboard for a contractor or
// port agent. Trial version, kept in the browser (see
// src/lib/profilePreview.ts).
export function ProfileView() {
  const t = useTranslations("Profile");
  const preview = useProfilePreview();
  // The copy being edited, or null while just looking.
  const [editing, setEditing] = useState<Profile | null>(null);

  if (!preview) return <div className="min-h-[70vh]" />;
  if (preview.business)
    return (
      <BusinessDashboard
        business={preview.business}
        requests={preview.requests}
      />
    );
  const { profile, saved, requests } = preview;
  // Someone fresh from Sign up has an email but no name yet.
  const draft = editing ?? (profile && !profile.name ? profile : null);

  if (draft) {
    return (
      <div className="mx-auto w-full max-w-3xl px-6 py-10 sm:py-14">
        <h1 className="text-4xl tracking-tight text-ink">
          {profile?.name ? t("editTitle") : t("createTitle")}
        </h1>
        <TrialNote />
        <div className="mt-8">
          <ProfileForm
            profile={draft}
            onSave={(next) => {
              const ok = saveProfile(next);
              if (ok) {
                setEditing(null);
                window.scrollTo(0, 0);
              }
              return ok;
            }}
            onCancel={editing ? () => setEditing(null) : undefined}
          />
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto w-full max-w-3xl px-6 py-14 sm:py-20">
        <h1 className="text-4xl tracking-tight text-ink">{t("emptyTitle")}</h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-soft">
          {t("emptyText")}
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link href="/sign-up" className={primary}>
            {t("signUp")}
          </Link>
          <Link href="/log-in" className={textLink}>
            {t("logIn")}
          </Link>
        </div>
      </div>
    );
  }

  const contractors = saved.flatMap(
    (key) => CONTRACTORS.find((contractor) => contractor.key === key) ?? [],
  );
  const contact = [
    { label: t("email"), value: profile.email },
    { label: t("phone"), value: profile.phone },
  ].filter(({ value }) => value);

  return (
    <div>
      <div className="relative h-44 sm:h-64">
        <Image
          src="/images/hero.webp"
          alt=""
          fill
          preload
          sizes="100vw"
          className="object-cover object-[50%_62%]"
        />
      </div>

      <div className="mx-auto max-w-6xl px-6 pb-16">
        <div className="flex flex-wrap items-end gap-x-7 gap-y-4">
          <div className="relative -mt-16 flex h-32 w-32 shrink-0 items-center justify-center overflow-hidden rounded-full border-[6px] border-white bg-cyan-100 text-5xl text-cyan-800 uppercase sm:-mt-20 sm:h-40 sm:w-40">
            {profile.photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profile.photo}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              <span aria-hidden>{Array.from(profile.name)[0]}</span>
            )}
          </div>
          <div className="min-w-0 flex-1 basis-64 sm:pt-4">
            <h1 className="text-4xl tracking-tight wrap-anywhere text-ink sm:text-5xl">
              {profile.name}
            </h1>
            <p className="mt-2 text-lg text-ink-soft">
              {profile.country
                ? t("captainFrom", { country: profile.country })
                : t("captain")}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setEditing(profile)}
            className={primary}
          >
            {t("edit")}
          </button>
        </div>
        <TrialNote />
        <TownField profile={profile} />

        <div className="mt-10 grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16">
          <div className="min-w-0 space-y-12">
            {profile.about && (
              <section>
                <h2 className={heading}>{t("about")}</h2>
                <p className="mt-3 max-w-prose text-lg leading-relaxed whitespace-pre-line text-ink-soft">
                  {profile.about}
                </p>
              </section>
            )}

            <section>
              <h2 className={heading}>{t("yachts")}</h2>
              <div className="mt-5 space-y-8">
                {profile.yachts.map((yacht) => (
                  <YachtCard key={yacht.id} yacht={yacht} />
                ))}
              </div>
              <button
                type="button"
                onClick={() =>
                  setEditing({
                    ...profile,
                    yachts: [...profile.yachts, newYacht()],
                  })
                }
                className={`${outline} ${profile.yachts.length ? "mt-6" : ""}`}
              >
                {profile.yachts.length
                  ? t("form.addAnotherYacht")
                  : t("form.addYacht")}
              </button>
            </section>

            <div className="space-y-3">
              {requests.length > 0 && (
                <Fold
                  title={t("quoteRequests")}
                  text={t("offersReceived", {
                    count: requests.reduce(
                      (total, { offers }) => total + offers.length,
                      0,
                    ),
                  })}
                  count={requests.length}
                >
                  <ul className="space-y-4">
                    {requests.map((request) => (
                      <QuoteRequestCard
                        key={request.id}
                        request={request}
                        viewer="captain"
                      />
                    ))}
                  </ul>
                </Fold>
              )}

              <Fold
                title={t("savedContractors")}
                text={t("savedText")}
                count={contractors.length}
              >
                {contractors.length ? (
                  <ul>
                    {contractors.map((contractor) => (
                      <SavedContractor
                        key={contractor.key}
                        contractor={contractor}
                      />
                    ))}
                  </ul>
                ) : (
                  <p className="text-ink-soft">{t("noneSaved")}</p>
                )}
                <p className="mt-5">
                  <Link href="/contractors" className={textLink}>
                    {t("findContractors")}
                  </Link>
                </p>
              </Fold>
            </div>
          </div>

          <aside className="space-y-10">
            {contact.length > 0 && (
              <section className="rounded-2xl bg-surface-alt p-6">
                <h2 className="text-xl font-semibold text-ink">
                  {t("contact")}
                </h2>
                <p className="mt-1 text-sm text-ink-soft">{t("private")}</p>
                <Facts facts={contact} />
              </section>
            )}
            {profile.languages && (
              <section>
                <h2 className="text-xl font-semibold text-ink">
                  {t("languages")}
                </h2>
                <p className="mt-3 font-semibold wrap-anywhere text-ink">
                  {profile.languages}
                </p>
              </section>
            )}
            <section>
              <h2 className="text-xl font-semibold text-ink">{t("account")}</h2>
              <button
                type="button"
                onClick={logOut}
                className={`${outline} mt-4`}
              >
                {t("logOut")}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(t("deleteConfirm"))) deleteProfile();
                }}
                className="mt-2 block min-h-11 text-sm font-semibold text-red-700 hover:text-red-800"
              >
                {t("delete")}
              </button>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}

// A section that opens on a tap, like the categories on Contractors.
function Fold({
  title,
  text,
  count,
  children,
}: {
  title: string;
  text: string;
  count: number;
  children: ReactNode;
}) {
  return (
    <details className="group rounded-2xl border border-border-soft bg-white transition-colors open:bg-surface-alt hover:border-cyan-300">
      <summary className="flex cursor-pointer list-none items-center gap-4 rounded-2xl px-5 py-4 focus-visible:ring-4 focus-visible:ring-cyan-500/20 focus-visible:outline-none [&::-webkit-details-marker]:hidden">
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-semibold tracking-tight text-ink">
            {title}
          </h2>
          <p className="mt-0.5 text-sm text-ink-soft">{text}</p>
        </div>
        <span className="rounded-full bg-cyan-50 px-2.5 py-1 text-xs font-semibold text-cyan-800">
          {count}
        </span>
        <ChevronDownIcon className="h-5 w-5 shrink-0 text-cyan-600 transition-transform group-open:rotate-180" />
      </summary>
      <div className="px-5 pt-1 pb-5">{children}</div>
    </details>
  );
}

// Changes often, so it's picked right on the profile and saved at once.
function TownField({ profile }: { profile: Profile }) {
  const t = useTranslations("Profile.town");
  return (
    <section className="mt-8 max-w-md">
      <SelectField
        id="town"
        label={t("label")}
        placeholder={t("placeholder")}
        value={profile.town}
        onChange={(town) => saveProfile({ ...profile, town })}
        options={[
          ...COAST_TOWNS.map((town) => ({ value: town, label: town })),
          { value: "away" as const, label: t("away") },
        ]}
      />
      <p className="mt-2 text-sm text-ink-soft">{t("hint")}</p>
    </section>
  );
}

function TrialNote() {
  const t = useTranslations("Profile");
  return (
    <p className="mt-8 flex gap-3 rounded-2xl bg-cyan-50 px-5 py-4 text-sm leading-relaxed text-ink-soft">
      <InfoIcon className="mt-0.5 h-5 w-5 shrink-0 text-cyan-700" />
      <span>{t("trialNote")}</span>
    </p>
  );
}

function Facts({ facts }: { facts: { label: string; value: string }[] }) {
  return (
    <dl className="mt-4 space-y-4">
      {facts.map(({ label, value }) => (
        <div key={label}>
          <dt className="text-sm text-ink-soft">{label}</dt>
          <dd className="mt-0.5 font-semibold wrap-anywhere text-ink">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function YachtCard({ yacht }: { yacht: Yacht }) {
  const t = useTranslations("Profile");
  const uses = useTranslations("Vignette.form.uses");
  const types = useTranslations("SignUp.boatTypes");
  const rows = [
    { label: t("yacht.make"), value: yacht.make },
    { label: t("yacht.model"), value: yacht.model },
    { label: t("yacht.type"), value: yacht.type && types(yacht.type) },
    {
      label: t("yacht.length"),
      value: yacht.length && t("yacht.metres", { length: yacht.length }),
    },
    { label: t("yacht.flag"), value: yacht.flag },
    { label: t("yacht.use"), value: yacht.use && uses(yacht.use) },
  ].filter(({ value }) => value);

  return (
    <div className="grid items-start gap-6 sm:grid-cols-2 sm:gap-8">
      {yacht.photo && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={yacht.photo}
          alt={yacht.name}
          className="aspect-4/3 w-full rounded-2xl object-cover"
        />
      )}
      <div className="min-w-0">
        <h3 className="text-2xl font-semibold wrap-anywhere text-ink">
          {yacht.name}
        </h3>
        <dl className="mt-3 border-b border-border-soft">
          {rows.map(({ label, value }) => (
            <div
              key={label}
              className="flex justify-between gap-4 border-t border-border-soft py-3"
            >
              <dt className="text-ink-soft">{label}</dt>
              <dd className="text-right font-semibold wrap-anywhere text-ink">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

function SavedContractor({ contractor }: { contractor: Contractor }) {
  const t = useTranslations("Profile");
  const categories = useTranslations("Contractors.categories");
  const { key, name, phones, emails } = contractor;
  const phone = phones?.[0];
  const email = emails?.[0];

  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-border-soft py-3.5">
      <div className="min-w-0 flex-1 basis-40">
        <p className="font-semibold text-ink">{name}</p>
        <p className="mt-0.5 text-sm text-ink-soft">
          {contractor.categories
            .map((category) => categories(`${category}.title`))
            .join(", ")}
        </p>
      </div>
      <button
        type="button"
        aria-label={t("removeSaved", { name })}
        onClick={() => toggleSavedContractor(key)}
        className="min-h-11 px-2 text-sm font-semibold text-ink-soft hover:text-ink"
      >
        {t("remove")}
      </button>
      {phone ? (
        <a
          href={`tel:${phone.replace(/\s/g, "")}`}
          aria-label={t("callSaved", { name })}
          className={outline}
        >
          {t("call")}
        </a>
      ) : (
        email && (
          <a
            href={`mailto:${email}`}
            aria-label={t("emailSaved", { name })}
            className={outline}
          >
            {t("email")}
          </a>
        )
      )}
    </li>
  );
}

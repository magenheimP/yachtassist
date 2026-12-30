"use client";

import { useState, type ReactNode } from "react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { CheckIcon, MailIcon, PhoneIcon } from "@/components/icons";
import { RankedBars, WeeklyVisitors } from "@/components/PanelCharts";
import {
  SAMPLE_BUSINESSES,
  SAMPLE_CAPTAIN_COUNTRIES,
  SAMPLE_CAPTAINS_JOINED,
  SAMPLE_JOBS,
  SAMPLE_PAGES,
  SAMPLE_REQUESTS,
  SAMPLE_SOURCES,
  SAMPLE_WEEKLY_VISITORS,
  type PanelBusiness,
  type PanelStatus,
} from "@/content/samplePanel";
import type { Business, QuoteCategory } from "@/lib/business";
import {
  setBusinessStatus,
  useStoredBusiness,
  useStoredRequests,
} from "@/lib/profilePreview";

const OWN_ID = "this-browser";
const DAY = 24 * 60 * 60 * 1000;
// After this long without a visit, a business is worth a call.
const QUIET_DAYS = 30;
const FILTERS = ["all", "unverified", "verified", "hidden"] as const;
const PERIODS = ["month", "year", "all"] as const;
const card = "rounded-2xl border border-border-soft bg-card p-5 sm:p-6";
const outline =
  "min-h-11 rounded-full border border-accent bg-card px-5 text-sm font-semibold text-accent transition-colors hover:bg-cyan-50";
const pressed =
  "min-h-11 rounded-full border border-cyan-400 bg-cyan-400 px-5 text-sm font-semibold text-navy-900";
const link =
  "inline-flex min-h-11 items-center gap-2 font-semibold text-accent wrap-anywhere hover:text-ink";

const sum = (numbers: number[]) => numbers.reduce((a, b) => a + b, 0);

const isIn = (business: PanelBusiness, category: QuoteCategory) =>
  category === "portAgents"
    ? business.kind === "agent"
    : business.categories.includes(category);

function fromBrowser(business: Business): PanelBusiness {
  const { name, kind, form, areas, phone, email, about, verified, hidden } =
    business;
  return {
    id: OWN_ID,
    name,
    kind,
    form,
    categories: kind === "agent" ? [] : business.categories,
    areas,
    phone,
    email,
    about,
    joinedDaysAgo: null,
    status: hidden ? "hidden" : verified ? "verified" : "unverified",
    offers: 0,
    jobs: 0, // Counted from the browser's requests instead.
    lastSeenDaysAgo: null,
  };
}

// The partner's control panel, TRIAL VERSION: made-up numbers and businesses
// (src/content/samplePanel.ts), plus the real fuel price date and the business
// signed up in this browser. Belongs behind the admin login once it's real.
export function ControlPanel({ fuelUpdatedAt }: { fuelUpdatedAt?: string }) {
  const own = useStoredBusiness();
  // Nothing until the browser is read, so dates and businesses are right.
  if (own === undefined) return <div className="min-h-screen" />;
  return <Panel own={own} fuelUpdatedAt={fuelUpdatedAt} />;
}

function Panel({
  own,
  fuelUpdatedAt,
}: {
  own: Business | null;
  fuelUpdatedAt?: string;
}) {
  const t = useTranslations("Control");
  const format = useFormatter();
  const locale = useLocale();
  const [now] = useState(() => Date.now());
  // Decisions about the made-up businesses last until the page is reloaded. The
  // browser's own business really changes on the (trial) site.
  const [decisions, setDecisions] = useState<Record<string, PanelStatus>>({});
  const [period, setPeriod] = useState<(typeof PERIODS)[number]>("month");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");

  const businesses = [
    ...(own?.name ? [fromBrowser(own)] : []),
    ...SAMPLE_BUSINESSES,
  ].map((business) => ({
    ...business,
    status: decisions[business.id] ?? business.status,
  }));

  function decide(id: string, status: PanelStatus) {
    if (id === OWN_ID)
      setBusinessStatus({
        verified: status === "verified",
        hidden: status === "hidden",
      });
    else setDecisions((current) => ({ ...current, [id]: status }));
  }

  // Only what was agreed with whom: not the price, the message or the captain.
  const ownJobs = useStoredRequests().flatMap(
    ({ category, offers, chosen }) => {
      const offer = offers.find(({ id }) => id === chosen?.offerId);
      return chosen && offer
        ? [
            {
              category,
              business: offer.from,
              daysAgo: Math.max(
                0,
                Math.floor((now - Date.parse(chosen.at)) / DAY),
              ),
            },
          ]
        : [];
    },
  );
  const jobs = [...ownJobs, ...SAMPLE_JOBS].sort(
    (a, b) => a.daysAgo - b.daysAgo,
  );
  // Jobs per business in the chosen period, most first.
  const yearStart = new Date(new Date(now).getFullYear(), 0, 1).getTime();
  const jobsBy = new Map<string, number>();
  for (const { business, daysAgo } of jobs)
    if (
      period === "all" ||
      (period === "month" ? daysAgo < 30 : now - daysAgo * DAY >= yearStart)
    )
      jobsBy.set(business, (jobsBy.get(business) ?? 0) + 1);
  const jobRanking = [...jobsBy]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count);

  const waiting = businesses
    .filter(({ status }) => status === "unverified")
    .sort((a, b) => (b.joinedDaysAgo ?? 0) - (a.joinedDaysAgo ?? 0));
  const onSite = businesses.filter(({ status }) => status !== "hidden");
  const verified = businesses.filter(({ status }) => status === "verified");
  const quiet = onSite.filter(
    ({ lastSeenDaysAgo }) => (lastSeenDaysAgo ?? 0) >= QUIET_DAYS,
  );
  const shown = businesses.filter(
    ({ status }) => filter === "all" || status === filter,
  );

  const demand = SAMPLE_REQUESTS.map((request) => ({
    ...request,
    listed: onSite.filter((b) => isIn(b, request.category)).length,
  })).sort(
    (a, b) => Number(a.listed > 0) - Number(b.listed > 0) || b.sent - a.sent,
  );
  const missing = demand.filter((row) => row.listed === 0);

  const [lastWeek, thisWeek] = SAMPLE_WEEKLY_VISITORS.slice(-2);
  const joined = (from: number, to: number) =>
    businesses.filter(
      ({ joinedDaysAgo }) =>
        (joinedDaysAgo ?? 0) >= from && (joinedDaysAgo ?? 0) < to,
    ).length;
  const signUps = SAMPLE_CAPTAINS_JOINED.thisWeek + joined(0, 7);
  const signUpsBefore = SAMPLE_CAPTAINS_JOINED.weekBefore + joined(7, 14);
  const captains = sum(SAMPLE_CAPTAIN_COUNTRIES.map(({ count }) => count));
  const requests = sum(SAMPLE_REQUESTS.map(({ sent }) => sent));
  const answered = sum(SAMPLE_REQUESTS.map((row) => row.answered));
  const kindCount = (kind: PanelBusiness["kind"], list = onSite) =>
    list.filter((business) => business.kind === kind).length;

  const fuelDays = fuelUpdatedAt
    ? Math.max(0, Math.floor((now - Date.parse(fuelUpdatedAt)) / DAY))
    : null;
  const fuelOld = fuelDays === null || fuelDays >= 7;
  const categoryName = useCategoryName();
  const countries = new Intl.DisplayNames([locale], { type: "region" });

  const tiles = [
    {
      key: "visitors",
      value: format.number(thisWeek),
      note: t("tiles.weekBefore", { count: lastWeek }),
    },
    {
      key: "signUps",
      value: format.number(signUps),
      note: t("tiles.weekBefore", { count: signUpsBefore }),
    },
    {
      key: "captains",
      value: format.number(captains),
      note: t("tiles.captainsNote"),
    },
    {
      key: "contractors",
      value: format.number(kindCount("contractor")),
      note: t("tiles.verifiedNote", {
        count: kindCount("contractor", verified),
      }),
    },
    {
      key: "agents",
      value: format.number(kindCount("agent")),
      note: t("tiles.verifiedNote", { count: kindCount("agent", verified) }),
    },
    {
      key: "requests",
      value: format.number(requests),
      note: t("tiles.answered", {
        percent: Math.round((answered / requests) * 100),
      }),
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-8 sm:px-6 sm:py-10">
      <p className="rounded-2xl border border-dashed border-ink-soft/40 p-5 text-sm leading-relaxed text-ink-soft">
        {t("trial")}
      </p>

      <section>
        <Heading title={t("todo.title")} />
        <ul className="mt-5 grid gap-3 md:grid-cols-2">
          <Todo
            done={waiting.length === 0}
            href="#waiting"
            action={t("todo.open")}
          >
            {t("todo.waiting", { count: waiting.length })}
          </Todo>
          <Todo done={!fuelOld} href="/admin" action={t("todo.updateFuel")}>
            {fuelDays === null
              ? t("todo.fuelUnknown")
              : t("todo.fuel", { days: fuelDays })}
          </Todo>
          <Todo
            done={missing.length === 0}
            href="#demand"
            action={t("todo.open")}
          >
            {t("todo.missing", { count: missing.length })}
          </Todo>
          <Todo
            done={quiet.length === 0}
            href="#businesses"
            action={t("todo.open")}
          >
            {t("todo.quiet", { count: quiet.length })}
          </Todo>
        </ul>
      </section>

      <section>
        <Heading title={t("tiles.title")} />
        <dl className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-3">
          {tiles.map(({ key, value, note }) => (
            <div key={key} className={card}>
              <dt className="text-sm text-ink-soft">{t(`tiles.${key}`)}</dt>
              <dd className="mt-1 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                {value}
              </dd>
              <dd className="mt-1 text-sm text-ink-soft">{note}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section>
        <Heading title={t("jobs.title")} text={t("jobs.text")} />
        <div className="mt-5 grid items-start gap-3 md:grid-cols-2">
          <div className={card}>
            <h3 className="font-semibold text-ink">{t("jobs.byBusiness")}</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {PERIODS.map((key) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={period === key}
                  onClick={() => setPeriod(key)}
                  className={period === key ? pressed : outline}
                >
                  {t(`jobs.periods.${key}`)}
                </button>
              ))}
            </div>
            <p role="status" className="mt-4 text-sm text-ink-soft">
              {t("jobs.count", {
                count: sum(jobRanking.map(({ count }) => count)),
              })}
            </p>
            <RankedBars items={jobRanking} />
          </div>
          <div className={card}>
            <h3 className="font-semibold text-ink">{t("jobs.latest")}</h3>
            <ul className="mt-2">
              {jobs.slice(0, 6).map((job, index) => (
                <li
                  key={index}
                  className="flex flex-wrap items-baseline justify-between gap-x-6 border-t border-border-soft py-3"
                >
                  <p className="min-w-0">
                    <span className="font-semibold wrap-anywhere text-ink">
                      {job.business}
                    </span>{" "}
                    <span className="text-ink-soft">
                      · {categoryName(job.category)}
                    </span>
                  </p>
                  <p className="text-sm text-ink-soft">
                    {t("jobs.when", { days: job.daysAgo })}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="waiting" className="scroll-mt-28">
        <Heading title={t("waiting.title")} text={t("waiting.text")} />
        {waiting.length === 0 ? (
          <p className="mt-5 text-ink-soft">{t("waiting.none")}</p>
        ) : (
          <ul className="mt-5 space-y-3">
            {waiting.map((business) => (
              <li key={business.id} className={card}>
                <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
                  <h3 className="text-xl font-semibold wrap-anywhere text-ink">
                    {business.name}
                  </h3>
                  <p className="text-sm font-semibold text-ink-soft">
                    {business.joinedDaysAgo === null
                      ? t("own")
                      : t("waiting.days", { days: business.joinedDaysAgo })}
                  </p>
                </div>
                <p className="mt-1 text-sm text-ink-soft">
                  <Work business={business} />
                </p>
                {business.about && (
                  <p className="mt-3 leading-relaxed whitespace-pre-line wrap-anywhere text-ink">
                    {business.about}
                  </p>
                )}
                <div className="mt-3 flex flex-wrap gap-x-6">
                  <a href={`tel:${business.phone}`} className={link}>
                    <PhoneIcon className="h-4 w-4 shrink-0" />
                    {business.phone}
                  </a>
                  <a href={`mailto:${business.email}`} className={link}>
                    <MailIcon className="h-4 w-4 shrink-0" />
                    {business.email}
                  </a>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => decide(business.id, "verified")}
                    aria-label={t("verifyName", { name: business.name })}
                    className="min-h-11 rounded-full bg-cyan-400 px-6 text-sm font-semibold text-navy-900 transition-colors hover:bg-cyan-300"
                  >
                    {t("verify")}
                  </button>
                  <button
                    type="button"
                    onClick={() => decide(business.id, "hidden")}
                    aria-label={t("hideName", { name: business.name })}
                    className={outline}
                  >
                    {t("hide")}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <Heading title={t("visitors.title")} text={t("visitors.text")} />
        <div className={`mt-5 ${card}`}>
          <h3 className="font-semibold text-ink">{t("visitors.weekly")}</h3>
          <WeeklyVisitors weeks={SAMPLE_WEEKLY_VISITORS} now={now} />
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          <div className={card}>
            <h3 className="font-semibold text-ink">{t("visitors.pages")}</h3>
            <RankedBars
              items={SAMPLE_PAGES.map(({ key, count }) => ({
                label: t(`pages.${key}`),
                count,
              }))}
            />
          </div>
          <div className={card}>
            <h3 className="font-semibold text-ink">{t("visitors.sources")}</h3>
            <RankedBars
              items={SAMPLE_SOURCES.map(({ key, count }) => ({
                label: t(`sources.${key}`),
                count,
              }))}
            />
          </div>
          <div className={card}>
            <h3 className="font-semibold text-ink">
              {t("visitors.countries")}
            </h3>
            <RankedBars
              items={SAMPLE_CAPTAIN_COUNTRIES.map(({ code, count }) => ({
                label: code
                  ? (countries.of(code) ?? code)
                  : t("visitors.otherCountries"),
                count,
              }))}
            />
          </div>
        </div>
      </section>

      <section id="demand" className="scroll-mt-28">
        <Heading title={t("demand.title")} text={t("demand.text")} />
        <div className={`mt-5 overflow-x-auto ${card}`}>
          <table className="w-full text-sm">
            <thead className="text-left align-bottom text-ink-soft">
              <tr>
                <th className="pb-3 font-medium">{t("demand.category")}</th>
                <th className="pb-3 pl-3 text-right font-medium">
                  {t("demand.sent")}
                </th>
                <th className="pb-3 pl-3 text-right font-medium">
                  {t("demand.answered")}
                </th>
                <th className="pb-3 pl-3 text-right font-medium">
                  {t("demand.listed")}
                </th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {demand.map((row) => (
                <tr key={row.category} className="border-t border-border-soft">
                  <td className="py-3">
                    <span className="font-semibold text-ink">
                      {categoryName(row.category)}
                    </span>
                    {row.listed === 0 && (
                      <span className="mt-0.5 block font-medium text-amber-800">
                        {t("demand.find")}
                      </span>
                    )}
                  </td>
                  <td className="py-3 pl-3 text-right">{row.sent}</td>
                  <td className="py-3 pl-3 text-right">{row.answered}</td>
                  <td className="py-3 pl-3 text-right">{row.listed}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="businesses" className="scroll-mt-28">
        <Heading title={t("list.title")} />
        <div className="mt-5 flex flex-wrap gap-2">
          {FILTERS.map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
              className={filter === key ? pressed : outline}
            >
              {t(`list.filters.${key}`)}{" "}
              {key === "all"
                ? businesses.length
                : businesses.filter(({ status }) => status === key).length}
            </button>
          ))}
        </div>
        {shown.length === 0 && (
          <p className="mt-5 text-ink-soft">{t("list.none")}</p>
        )}
        <ul className="mt-4 divide-y divide-border-soft rounded-2xl border border-border-soft bg-card">
          {shown.map((business) => (
            <li
              key={business.id}
              className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-4 sm:px-6"
            >
              <div className="min-w-0 flex-1 basis-72">
                <p className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold wrap-anywhere text-ink">
                    {business.name}
                  </span>
                  <StatusBadge status={business.status} />
                </p>
                <p className="mt-1 text-sm text-ink-soft">
                  <Work business={business} />
                </p>
                <p className="mt-1 text-sm text-ink-soft">
                  {business.lastSeenDaysAgo === null
                    ? t("own")
                    : t("list.lastSeen", { days: business.lastSeenDaysAgo })}
                  {business.status !== "hidden" && business.id !== OWN_ID && (
                    <> · {t("list.offers", { count: business.offers })}</>
                  )}
                </p>
                {quiet.some(({ id }) => id === business.id) && (
                  <p className="mt-1 text-sm font-medium text-amber-800">
                    {t("list.quiet")}
                  </p>
                )}
              </div>
              <a href={`tel:${business.phone}`} className={`text-sm ${link}`}>
                <PhoneIcon className="h-4 w-4 shrink-0" />
                {business.phone}
              </a>
              <button
                type="button"
                onClick={() =>
                  decide(
                    business.id,
                    business.status === "hidden" ? "unverified" : "hidden",
                  )
                }
                aria-label={
                  business.status === "hidden"
                    ? t("list.backName", { name: business.name })
                    : t("hideName", { name: business.name })
                }
                className={outline}
              >
                {business.status === "hidden" ? t("list.back") : t("hide")}
              </button>
              {business.status !== "hidden" && (
                <button
                  type="button"
                  onClick={() =>
                    decide(
                      business.id,
                      business.status === "verified"
                        ? "unverified"
                        : "verified",
                    )
                  }
                  aria-label={
                    business.status === "verified"
                      ? t("list.unverifyName", { name: business.name })
                      : t("verifyName", { name: business.name })
                  }
                  className={outline}
                >
                  {business.status === "verified"
                    ? t("list.unverify")
                    : t("verify")}
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function useCategoryName() {
  const t = useTranslations("Control");
  const c = useTranslations("Contractors.categories");
  return (category: QuoteCategory) =>
    category === "portAgents" ? t("portAgents") : c(`${category}.title`);
}

function Work({ business }: { business: PanelBusiness }) {
  const t = useTranslations("Business.forms");
  const categoryName = useCategoryName();
  const what =
    business.kind === "agent"
      ? [categoryName("portAgents")]
      : business.categories.map(categoryName);
  return [
    business.form && t(business.form),
    what.join(", "),
    business.areas.join(", "),
  ]
    .filter(Boolean)
    .join(" · ");
}

function Heading({ title, text }: { title: string; text?: string }) {
  return (
    <>
      <h2 className="text-2xl font-medium tracking-tight text-ink">{title}</h2>
      {text && (
        <p className="mt-2 max-w-3xl leading-relaxed text-ink-soft">{text}</p>
      )}
    </>
  );
}

function Todo({
  done,
  href,
  action,
  children,
}: {
  done: boolean;
  href: string;
  action: string;
  children: ReactNode;
}) {
  return (
    <li
      className={`flex items-center justify-between gap-4 rounded-2xl border px-5 py-3 ${
        done ? "border-border-soft" : "border-amber-300 bg-amber-50"
      }`}
    >
      <span className={done ? "text-ink-soft" : "font-medium text-ink"}>
        {children}
      </span>
      {done ? (
        <CheckIcon className="h-5 w-5 shrink-0 text-emerald-700" />
      ) : (
        <a href={href} className={`shrink-0 text-sm ${link}`}>
          {action}
        </a>
      )}
    </li>
  );
}

function StatusBadge({ status }: { status: PanelStatus }) {
  const t = useTranslations("Control.list.filters");
  const color = {
    unverified: "bg-amber-50 text-amber-800",
    verified: "bg-emerald-50 text-emerald-800",
    hidden: "bg-red-50 text-red-800",
  }[status];
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${color}`}>
      {t(status)}
    </span>
  );
}

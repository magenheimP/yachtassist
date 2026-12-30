"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { BusinessCard } from "@/components/BusinessCard";
import { BusinessForm } from "@/components/BusinessForm";
import { openRequests, REQUESTS_ID } from "@/components/BusinessSite";
import { Fold } from "@/components/Fold";
import { QuoteRequestCard } from "@/components/QuoteRequestCard";
import {
  hasFullListing,
  isInCategory,
  unansweredRequests,
  type Business,
  type QuoteRequest,
} from "@/lib/business";
import { setCaptainView } from "@/lib/businessView";
import {
  deleteBusiness,
  logOut,
  saveBusiness,
  setBusinessStatus,
} from "@/lib/profilePreview";

const heading = "text-2xl font-medium tracking-tight text-ink";
const outline =
  "min-h-11 rounded-full border border-accent bg-card px-5 text-sm font-semibold text-accent transition-colors hover:bg-cyan-50";

// The page of a signed-in contractor or port agent: their quote requests, where they
// stand (on the site, verified or not, and from 2028 paid or not), and how captains
// see them.
export function BusinessDashboard({
  business,
  requests,
}: {
  business: Business;
  requests: QuoteRequest[];
}) {
  const t = useTranslations("Business");
  const [editing, setEditing] = useState(false);
  useEffect(() => {
    // Back on their own page: the simple site again.
    setCaptainView(false);
    if (window.location.hash === `#${REQUESTS_ID}`) openRequests();
  }, []);
  const { verified, hidden, paid, after2027 } = business;
  const full = hasFullListing(business);
  const stage = hidden
    ? "hidden"
    : !after2027
      ? "launch"
      : paid
        ? "paid"
        : "basic";

  if (editing || !business.name) {
    return (
      <div className="mx-auto w-full max-w-3xl px-6 py-10 sm:py-14">
        <h1 className="text-4xl tracking-tight text-ink">
          {business.name ? t("editTitle") : t("createTitle")}
        </h1>
        <p className="mt-3 text-lg leading-relaxed text-ink-soft">
          {t("createIntro")}
        </p>
        <div className="mt-8">
          <BusinessForm
            business={business}
            onSave={(next) => {
              const ok = saveBusiness(next);
              if (ok) {
                setEditing(false);
                window.scrollTo(0, 0);
              }
              return ok;
            }}
            onCancel={business.name ? () => setEditing(false) : undefined}
          />
        </div>
      </div>
    );
  }

  const received = requests.filter((request) => request.delivered);
  const unanswered = unansweredRequests(requests).length;
  const undelivered = requests.filter(
    (request) => !request.delivered && isInCategory(business, request.category),
  );
  // Only the mark was missing, or only the subscription.
  const missedMark = verified
    ? 0
    : undelivered.filter((request) => request.verifiedOnly).length;
  const missed = undelivered.length - missedMark;

  return (
    <div className="mx-auto w-full max-w-4xl space-y-12 px-6 py-10 sm:py-14">
      <div>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1 className="min-w-0 text-4xl tracking-tight wrap-anywhere text-ink sm:text-5xl">
            {business.name}
          </h1>
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="min-h-12 rounded-full bg-cyan-400 px-7 font-semibold text-navy-900 transition-colors hover:bg-cyan-300"
          >
            {t("edit")}
          </button>
        </div>
      </div>

      {!hidden && (
        <section>
          {full || received.length > 0 ? (
            <Fold
              id={REQUESTS_ID}
              title={t("requests")}
              text={
                unanswered > 0
                  ? t("unanswered", { count: unanswered })
                  : t("requestsText")
              }
              count={received.length}
            >
              {received.length > 0 ? (
                <ul className="space-y-4">
                  {received.map((request) => (
                    <QuoteRequestCard
                      key={request.id}
                      request={request}
                      viewer="business"
                    />
                  ))}
                </ul>
              ) : (
                <p className="text-ink-soft">{t("noRequests")}</p>
              )}
            </Fold>
          ) : (
            <h2 className={heading}>{t("requests")}</h2>
          )}
          {!full && (
            <p className="mt-3 leading-relaxed text-ink-soft">
              {missed > 0
                ? t("missed", { count: missed })
                : t("requestsLocked")}
            </p>
          )}
          {full && missedMark > 0 && (
            <p className="mt-3 leading-relaxed text-ink">
              {t("missedMark", { count: missedMark })}
            </p>
          )}
        </section>
      )}

      <section
        aria-live="polite"
        className="rounded-2xl border border-border-soft bg-surface-alt p-6"
      >
        <h2 className="text-xl font-semibold text-ink">
          {t(`stages.${stage}.title`)}
        </h2>
        <p className="mt-2 leading-relaxed text-ink-soft">
          {t(`stages.${stage}.text`)}
        </p>
        {!hidden && (
          <p className="mt-3 leading-relaxed text-ink">
            {verified ? t("isVerified") : t("notVerified")}
          </p>
        )}
      </section>

      <section>
        <h2 className={heading}>{t("previewTitle")}</h2>
        <p className="mt-2 leading-relaxed text-ink-soft">
          {t(`stages.${stage}.preview`)}
        </p>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2">
          {!hidden && <BusinessCard business={business} />}
          {stage === "basic" && (
            <BusinessCard business={{ ...business, paid: true }} />
          )}
        </ul>
      </section>

      {/* Stands in for the partner's admin and for payment. */}
      <section className="rounded-2xl border border-dashed border-ink-soft/40 p-6">
        <h2 className="font-semibold text-ink">{t("trial.title")}</h2>
        <p className="mt-1 text-sm leading-relaxed text-ink-soft">
          {t("trial.text")}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setBusinessStatus({ verified: !verified })}
            className={outline}
          >
            {verified ? t("trial.unverify") : t("trial.verify")}
          </button>
          <button
            type="button"
            onClick={() =>
              setBusinessStatus({ after2027: !after2027, paid: false })
            }
            className={outline}
          >
            {after2027 ? t("trial.to2027") : t("trial.to2028")}
          </button>
          {after2027 && (
            <button
              type="button"
              onClick={() => setBusinessStatus({ paid: !paid })}
              className={outline}
            >
              {paid ? t("trial.expire") : t("trial.pay")}
            </button>
          )}
        </div>
      </section>

      <section className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-border-soft pt-6">
        <button type="button" onClick={logOut} className={outline}>
          {t("logOut")}
        </button>
        <button
          type="button"
          onClick={() => {
            if (window.confirm(t("deleteConfirm"))) deleteBusiness();
          }}
          className="min-h-11 text-sm font-semibold text-red-700 hover:text-red-800"
        >
          {t("delete")}
        </button>
      </section>
    </div>
  );
}

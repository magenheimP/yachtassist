"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { useFormatter, useTranslations } from "next-intl";
import { VerifiedMark } from "@/components/BusinessCard";
import { control, fieldLabel } from "@/components/CalculatorParts";
import { useQuoteCategoryName } from "@/components/QuoteDialog";
import { TextField } from "@/components/TextField";
import type { QuoteRequest } from "@/lib/business";
import { sendOffer } from "@/lib/profilePreview";

const link =
  "inline-flex items-center font-semibold text-cyan-700 wrap-anywhere hover:text-cyan-600 max-sm:min-h-11 max-sm:text-base";

const problemText =
  "mt-2 leading-relaxed whitespace-pre-line wrap-anywhere text-ink";

// One quote request with its offer, as the captain sees it or as the business
// that received it does (who can answer it).
export function QuoteRequestCard({
  request,
  viewer,
  example,
}: {
  request: QuoteRequest;
  viewer: "captain" | "business";
  example?: boolean; // Made up: its phone and email can't be tapped.
}) {
  const t = useTranslations("Quotes");
  const format = useFormatter();
  const categoryName = useQuoteCategoryName();
  const { captain, offer } = request;

  return (
    <li className="rounded-2xl border border-border-soft bg-white p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="font-semibold text-ink">
          {categoryName(request.category)}
        </h3>
        <p className="text-sm text-ink-soft">
          {format.dateTime(new Date(request.sentAt), {
            day: "numeric",
            month: "short",
            hour: "2-digit",
            minute: "2-digit",
            hourCycle: "h23",
          })}
        </p>
      </div>
      {viewer === "business" ? (
        <Translated
          available={Boolean(request.translation)}
          startTranslated
          originalNote={t("translation.captainsWords")}
          trialNote={t("translation.trialRequest")}
        >
          {(translated) => (
            <p
              className={problemText}
              lang={translated ? "sr-Latn-ME" : undefined}
            >
              {translated ? request.translation : request.problem}
            </p>
          )}
        </Translated>
      ) : (
        <p className={problemText}>{request.problem}</p>
      )}
      {request.photos.length > 0 && (
        <ul className="mt-3 grid grid-cols-3 gap-2">
          {request.photos.map((photo, index) => (
            <li key={photo.slice(-60)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo}
                alt={t("photoAlt", { number: index + 1 })}
                className="aspect-4/3 w-full rounded-xl object-cover"
              />
            </li>
          ))}
        </ul>
      )}
      <p className="mt-3 text-sm text-ink-soft">
        {[
          request.yacht,
          request.place,
          t(`times.${request.time}`),
          request.verifiedOnly && t("onlyVerified"),
        ]
          .filter(Boolean)
          .join(" · ")}
      </p>

      {viewer === "business" && (
        <p
          inert={example}
          className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm max-sm:flex-col max-sm:gap-y-0"
        >
          <span className="font-semibold text-ink">
            {captain.name || t("aCaptain")}
          </span>
          {captain.phone && (
            <a
              href={`tel:${captain.phone.replace(/\s/g, "")}`}
              className={link}
            >
              {captain.phone}
            </a>
          )}
          <a href={`mailto:${captain.email}`} className={link}>
            {captain.email}
          </a>
        </p>
      )}

      {offer ? (
        <div className="mt-4 rounded-xl bg-cyan-50 p-4">
          <p className="flex flex-wrap items-center gap-2 text-sm text-ink-soft">
            {viewer === "captain"
              ? t("offerFrom", { name: offer.from })
              : t("yourOffer")}
            {viewer === "captain" && offer.verified && <VerifiedMark />}
          </p>
          <Translated
            available={Boolean(offer.translation)}
            startTranslated={viewer === "captain"}
            originalNote={
              viewer === "captain"
                ? t("translation.businessWords")
                : t("translation.captainGets")
            }
            trialNote={
              viewer === "captain"
                ? t("translation.trialOffer")
                : t("translation.trialYourOffer")
            }
          >
            {(translated) => {
              const { price, text } =
                (translated && offer.translation) || offer;
              return (
                <div lang={translated ? "en" : undefined}>
                  <p className="mt-1 text-xl font-semibold wrap-anywhere text-ink">
                    {price}
                  </p>
                  {text && (
                    <p className="mt-1 leading-relaxed whitespace-pre-line wrap-anywhere text-ink">
                      {text}
                    </p>
                  )}
                </div>
              );
            }}
          </Translated>
          {viewer === "captain" && (
            <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm max-sm:flex-col max-sm:gap-y-0">
              {offer.phone && (
                <a
                  href={`tel:${offer.phone.replace(/\s/g, "")}`}
                  className={link}
                >
                  {offer.phone}
                </a>
              )}
              <a href={`mailto:${offer.email}`} className={link}>
                {offer.email}
              </a>
            </p>
          )}
        </div>
      ) : viewer === "captain" ? (
        <p className="mt-4 text-sm font-semibold text-ink-soft">
          {t("waiting")}
        </p>
      ) : (
        <OfferForm requestId={request.id} />
      )}
    </li>
  );
}

// Captains and businesses write in their own language and read in their own, and
// both can switch between the translation and the original, in case the
// translation got something wrong.
function Translated({
  available,
  startTranslated,
  originalNote,
  trialNote,
  children,
}: {
  available: boolean;
  startTranslated: boolean;
  originalNote: string;
  trialNote: string;
  children: (translated: boolean) => ReactNode;
}) {
  const t = useTranslations("Quotes.translation");
  const [translated, setTranslated] = useState(startTranslated);

  if (!available) {
    return (
      <>
        {children(false)}
        <p className="mt-2 text-sm text-ink-soft">{trialNote}</p>
      </>
    );
  }
  return (
    <>
      {children(translated)}
      <p className="mt-1 flex flex-wrap items-center gap-x-3 text-sm text-ink-soft">
        {translated ? t("automatic") : originalNote}
        <button
          type="button"
          onClick={() => setTranslated(!translated)}
          className="min-h-11 font-semibold text-cyan-700 underline decoration-cyan-300 underline-offset-2 hover:text-cyan-600"
        >
          {translated ? t("showOriginal") : t("showTranslation")}
        </button>
      </p>
    </>
  );
}

function OfferForm({ requestId }: { requestId: string }) {
  const t = useTranslations("Quotes");
  const [price, setPrice] = useState("");
  const [text, setText] = useState("");
  const [failed, setFailed] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFailed(!sendOffer(requestId, price.trim(), text.trim()));
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-4 space-y-4 border-t border-border-soft pt-4"
    >
      <TextField
        label={t("price")}
        required
        pattern=".*\S.*"
        placeholder={t("pricePlaceholder")}
        value={price}
        onChange={(event) => setPrice(event.target.value)}
      />
      <div>
        <label htmlFor={`offer-${requestId}`} className={fieldLabel}>
          {t("offerText")}
        </label>
        <textarea
          id={`offer-${requestId}`}
          rows={3}
          maxLength={1000}
          value={text}
          onChange={(event) => setText(event.target.value)}
          className={`${control} mt-2.5`}
        />
      </div>
      {failed && (
        <p role="alert" className="text-sm font-medium text-red-700">
          {t("error")}
        </p>
      )}
      <button
        type="submit"
        className="min-h-11 rounded-full bg-cyan-700 px-6 text-sm font-semibold text-white transition-colors hover:bg-cyan-800"
      >
        {t("sendOffer")}
      </button>
    </form>
  );
}

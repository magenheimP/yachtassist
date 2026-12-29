"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { control, fieldLabel, SelectField } from "@/components/CalculatorParts";
import { CloseIcon } from "@/components/icons";
import { PhotosField } from "@/components/PhotoField";
import { TextField } from "@/components/TextField";
import {
  MAX_REQUEST_PHOTOS,
  QUOTE_TIMES,
  type QuoteCategory,
  type QuoteTime,
} from "@/lib/business";
import { SUPPLY_CATEGORIES, TRANSFER_CATEGORIES } from "@/lib/contractors";
import {
  sendQuoteRequest,
  useProfilePreview,
  type Profile,
} from "@/lib/profilePreview";

// The category's name, for quote requests anywhere on the site.
export function useQuoteCategoryName() {
  const contractors = useTranslations("Contractors.categories");
  const agents = useTranslations("PortAgents");
  return (category: QuoteCategory) =>
    category === "portAgents"
      ? agents("title")
      : contractors(`${category}.title`);
}

// "Request a quote": the captain describes the job once, and it goes to every
// contractor in the category who gets requests, or only the Verified ones. Render it while open; it's modal.
export function QuoteDialog({
  category,
  onClose,
}: {
  category: QuoteCategory;
  onClose: () => void;
}) {
  const t = useTranslations("Quotes");
  const categoryName = useQuoteCategoryName()(category);
  const preview = useProfilePreview();
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  // Who received it: a name, or null for nobody. Undefined until it's sent.
  const [receiver, setReceiver] = useState<string | null>();

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[min(40rem,calc(100vw-2rem))] overflow-y-auto overscroll-contain rounded-2xl bg-white p-5 text-ink backdrop:bg-navy-900/60 sm:p-8"
    >
      <div className="flex items-start justify-between gap-4">
        <h2 id={titleId} className="text-2xl font-medium tracking-tight">
          {t("title", { category: categoryName })}
        </h2>
        <button
          type="button"
          aria-label={t("close")}
          onClick={() => ref.current?.close()}
          className="-mt-2 -mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-soft hover:bg-surface-alt hover:text-ink"
        >
          <CloseIcon className="h-5 w-5" />
        </button>
      </div>

      {receiver !== undefined ? (
        <div role="status">
          <p className="mt-3 leading-relaxed text-ink-soft">{t("sent")}</p>
          <p className="mt-4 rounded-2xl bg-cyan-50 px-5 py-4 text-sm leading-relaxed text-ink-soft">
            {receiver
              ? t("trialReceived", { name: receiver })
              : t("trialNobody")}
          </p>
          <Link href="/profile" className={`${primary} mt-6`}>
            {t("seeRequests")}
          </Link>
        </div>
      ) : preview?.profile ? (
        <QuoteForm
          category={category}
          profile={preview.profile}
          onSent={setReceiver}
        />
      ) : (
        <div>
          <p className="mt-3 leading-relaxed text-ink-soft">
            {preview?.business ? t("captainsOnly") : t("signUpText")}
          </p>
          {!preview?.business && (
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link href="/sign-up" className={primary}>
                {t("signUp")}
              </Link>
              <Link
                href="/log-in"
                className="font-semibold text-cyan-700 underline decoration-cyan-300 underline-offset-2 hover:text-cyan-600"
              >
                {t("logIn")}
              </Link>
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}

function placeholderKey(category: QuoteCategory) {
  if (category === "portAgents") return "problemPlaceholderAgent";
  const isIn = (list: readonly string[]) => list.includes(category);
  if (isIn(TRANSFER_CATEGORIES)) return "problemPlaceholderTransfer";
  if (isIn(SUPPLY_CATEGORIES)) return "problemPlaceholderSupply";
  return "problemPlaceholder";
}

const primary =
  "inline-flex min-h-12 items-center justify-center rounded-full bg-cyan-700 px-7 font-semibold text-white transition-colors hover:bg-cyan-800";

function QuoteForm({
  category,
  profile,
  onSent,
}: {
  category: QuoteCategory;
  profile: Profile;
  onSent: (receiver: string | null) => void;
}) {
  const t = useTranslations("Quotes");
  const types = useTranslations("SignUp.boatTypes");
  const problemId = useId();
  const [yachtId, setYachtId] = useState(profile.yachts[0]?.id ?? "");
  const [problem, setProblem] = useState("");
  const [place, setPlace] = useState<string>(
    profile.town === "away" ? "" : profile.town,
  );
  const [time, setTime] = useState<QuoteTime>("asap");
  const [photos, setPhotos] = useState<string[]>([]);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [failed, setFailed] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const yacht = profile.yachts.find(({ id }) => id === yachtId);
    const result = sendQuoteRequest({
      category,
      problem: problem.trim(),
      place: place.trim(),
      time,
      photos,
      verifiedOnly,
      yacht: yacht
        ? [
            yacht.name,
            [yacht.make, yacht.model].filter(Boolean).join(" "),
            yacht.type && types(yacht.type),
            yacht.length && `${yacht.length} m`,
          ]
            .filter(Boolean)
            .join(", ")
        : "",
      captain: {
        name: profile.name,
        email: profile.email,
        phone: profile.phone,
      },
    });
    if (result === false) setFailed(true);
    else onSent(result);
  }

  return (
    <form onSubmit={handleSubmit} className="mt-3 space-y-5">
      <p className="leading-relaxed text-ink-soft">{t("intro")}</p>
      <div>
        <label htmlFor={problemId} className={fieldLabel}>
          {t("problem")}
        </label>
        <textarea
          id={problemId}
          rows={5}
          required
          maxLength={2000}
          placeholder={t(placeholderKey(category))}
          value={problem}
          onChange={(event) => setProblem(event.target.value)}
          className={`${control} mt-2.5`}
        />
      </div>
      <PhotosField
        label={t("photos")}
        photos={photos}
        max={MAX_REQUEST_PHOTOS}
        onChange={setPhotos}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label={t("place")}
          required
          pattern=".*\S.*"
          placeholder={t("placePlaceholder")}
          value={place}
          onChange={(event) => setPlace(event.target.value)}
        />
        <SelectField
          id="quote-time"
          label={t("time")}
          placeholder=""
          value={time}
          onChange={setTime}
          options={QUOTE_TIMES.map((value) => ({
            value,
            label: t(`times.${value}`),
          }))}
        />
        {profile.yachts.length > 0 && (
          <SelectField
            id="quote-yacht"
            label={t("yacht")}
            placeholder=""
            value={yachtId}
            onChange={setYachtId}
            options={profile.yachts.map(({ id, name }) => ({
              value: id,
              label: name,
            }))}
          />
        )}
      </div>
      <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-border-soft p-4">
        <input
          type="checkbox"
          checked={verifiedOnly}
          onChange={(event) => setVerifiedOnly(event.target.checked)}
          className="mt-0.5 h-5 w-5 shrink-0 accent-cyan-700"
        />
        <span>
          <span className="font-semibold text-ink">{t("verifiedOnly")}</span>
          <span className="mt-0.5 block text-sm leading-relaxed text-ink-soft">
            {t("verifiedOnlyNote")}
          </span>
        </span>
      </label>
      <p className="text-sm leading-relaxed text-ink-soft">{t("shareNote")}</p>
      {failed && (
        <p role="alert" className="text-sm font-medium text-red-700">
          {t("error")}
        </p>
      )}
      <button type="submit" className={`${primary} w-full sm:w-auto`}>
        {t("send")}
      </button>
    </form>
  );
}

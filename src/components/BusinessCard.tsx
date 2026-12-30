import { useTranslations } from "next-intl";
import {
  CheckIcon,
  ChevronDownIcon,
  GlobeIcon,
  MailIcon,
  PhoneIcon,
} from "@/components/icons";
import { hasFullListing, type Business } from "@/lib/business";
import { contactLink } from "@/lib/contactLink";

const pill =
  "rounded-full bg-cyan-50 px-2.5 py-1 text-xs font-medium text-accent";

const splitList = (text: string) =>
  text
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

// How visitors see a contractor or port agent who signed up: name and
// contact, or the whole profile (see hasFullListing). A list item for the same
// grids as the other contractor cards; the whole profile takes the full width.
export function BusinessCard({
  business,
  open,
}: {
  business: Business;
  open?: boolean; // Start with the full profile unfolded.
}) {
  const t = useTranslations("Business");
  const { name, phone, email } = business;
  const full = hasFullListing(business);

  return (
    <li
      className={`rounded-2xl border bg-card p-5 ${
        full ? "border-accent sm:col-span-2 sm:p-6" : "border-border-soft"
      }`}
    >
      <div className="flex items-start gap-4">
        {full && business.logo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={business.logo}
            alt=""
            className="h-16 w-16 shrink-0 rounded-xl border border-border-soft object-contain"
          />
        )}
        <div className="min-w-0">
          <h3
            className={`font-semibold wrap-anywhere text-ink ${full ? "text-xl" : ""}`}
          >
            {name}
          </h3>
          <p className="mt-1.5 flex flex-wrap gap-1.5 text-xs font-semibold empty:hidden">
            {business.verified && <VerifiedMark />}
            {business.form && (
              <span className="rounded-full bg-surface-alt px-2.5 py-1 text-ink-soft">
                {t(`forms.${business.form}`)}
              </span>
            )}
            {full && business.after2027 && (
              <span className="rounded-full bg-cyan-400 px-2.5 py-1 text-navy-900">
                {t("featured")}
              </span>
            )}
            {full && business.urgent && (
              <span className="rounded-full bg-amber-50 px-2.5 py-1 text-amber-900">
                {t("urgent")}
              </span>
            )}
          </p>
        </div>
      </div>

      {full && business.about && (
        <p className="mt-4 leading-relaxed whitespace-pre-line text-ink-soft">
          {business.about}
        </p>
      )}

      <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t border-border-soft pt-4 text-sm max-sm:flex-col max-sm:gap-y-0 max-sm:pt-2">
        {phone && (
          <li>
            <a href={`tel:${phone.replace(/\s/g, "")}`} className={contactLink}>
              <PhoneIcon className="mt-0.5 h-4 w-4 shrink-0" />
              {phone}
            </a>
          </li>
        )}
        {full && business.whatsapp && phone && (
          <li>
            <a
              href={`https://wa.me/${phone.replace(/\D/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className={contactLink}
            >
              WhatsApp
            </a>
          </li>
        )}
        <li>
          <a href={`mailto:${email}`} className={contactLink}>
            <MailIcon className="mt-0.5 h-4 w-4 shrink-0" />
            {email}
          </a>
        </li>
        {full && business.website && (
          <li>
            <a
              href={business.website}
              target="_blank"
              rel="noopener noreferrer"
              className={contactLink}
            >
              <GlobeIcon className="mt-0.5 h-4 w-4 shrink-0" />
              {new URL(business.website).hostname.replace(/^www\./, "")}
            </a>
          </li>
        )}
      </ul>

      {full && <FullProfile business={business} open={open} />}
    </li>
  );
}

// The partner has called and checked this business.
export function VerifiedMark() {
  const t = useTranslations("Business");
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">
      <CheckIcon className="h-3 w-3" />
      {t("verified")}
    </span>
  );
}

function FullProfile({
  business,
  open,
}: {
  business: Business;
  open?: boolean;
}) {
  const t = useTranslations("Business");
  const rows = [
    { label: t("worksIn"), items: business.areas },
    { label: t("brands"), items: splitList(business.brands) },
    { label: t("languages"), items: splitList(business.languages) },
  ].filter(({ items }) => items.length > 0);
  if (rows.length === 0 && business.photos.length === 0) return null;

  return (
    <details open={open} className="group/full mt-4">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-sm font-semibold text-accent hover:text-ink [&::-webkit-details-marker]:hidden">
        {t("viewFull")}
        <ChevronDownIcon className="h-4 w-4 transition-transform group-open/full:rotate-180" />
      </summary>
      <dl className="mt-2 space-y-3">
        {rows.map(({ label, items }) => (
          <div key={label}>
            <dt className="text-sm text-ink-soft">{label}</dt>
            <dd className="mt-1.5 flex flex-wrap gap-1.5">
              {items.map((item) => (
                <span key={item} className={pill}>
                  {item}
                </span>
              ))}
            </dd>
          </div>
        ))}
      </dl>
      {business.photos.length > 0 && (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {business.photos.map((photo, index) => (
            <li key={photo.slice(-60)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo}
                alt={t("workPhoto", { number: index + 1 })}
                className="aspect-4/3 w-full rounded-xl object-cover"
              />
            </li>
          ))}
        </ul>
      )}
    </details>
  );
}

"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import {
  contractorsIn,
  type Contractor,
  type ContractorCategory,
} from "@/lib/contractors";
import { Link } from "@/i18n/navigation";
import { BusinessCard } from "@/components/BusinessCard";
import { CategorySearch } from "@/components/CategorySearch";
import { QuoteDialog } from "@/components/QuoteDialog";
import { SaveContractorButton } from "@/components/SaveContractorButton";
import {
  ChevronDownIcon,
  GlobeIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
} from "@/components/icons";
import { isInCategory } from "@/lib/business";
import { useProfilePreview } from "@/lib/profilePreview";
import { TRIAL } from "@/lib/trial";

const contactLink =
  "inline-flex min-w-0 items-start gap-2 text-cyan-700 wrap-anywhere hover:text-cyan-600";

// The list on Contractors, Supplies & Shore Services and Transfers.
// Only the categories show at first; tapping one opens its contractors right
// below it. Native <details>, so every contractor is still in the
// server-rendered HTML for search engines, and it works without JavaScript.
// Picking categories in the search field leaves only those, already open.
// "Request a quote" next to each category sends the job to its paying
// contractors. The contractor who signed up in this browser is listed too
// (trial version, src/lib/profilePreview.ts).
export function ContractorDirectory({
  categories,
  searchPlaceholder,
}: {
  categories: readonly ContractorCategory[];
  searchPlaceholder: string;
}) {
  const t = useTranslations("Contractors");
  const quotes = useTranslations("Quotes");
  const [quoteFor, setQuoteFor] = useState<ContractorCategory | null>(null);
  const listing = useProfilePreview()?.listing;
  const listingIn = (category: ContractorCategory) =>
    listing && isInCategory(listing, category) ? listing : null;
  const countIn = (category: ContractorCategory) =>
    contractorsIn(category).length + (listingIn(category) ? 1 : 0);
  const [selected, setSelected] = useState<ContractorCategory[]>([]);

  const filtering = selected.length > 0;
  const shown = filtering
    ? categories.filter((category) => selected.includes(category))
    : categories;

  return (
    <div className="space-y-3">
      <div className="mb-6">
        <CategorySearch
          placeholder={searchPlaceholder}
          options={categories.map((category) => ({
            value: category,
            label: t(`categories.${category}.title`),
            description: t(`categories.${category}.description`),
            count: countIn(category),
          }))}
          selected={selected}
          onChange={setSelected}
        />
      </div>
      {shown.map((category) => {
        const contractors = contractorsIn(category);
        const listed = listingIn(category);
        return (
          <details
            // A new key starts it open when picked, closed in the full list.
            key={filtering ? `${category}-picked` : category}
            open={filtering || undefined}
            id={category}
            className="group scroll-mt-24 rounded-2xl border border-border-soft bg-white transition-colors open:bg-surface-alt hover:border-cyan-300"
          >
            <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl px-5 py-4 focus-visible:ring-4 focus-visible:ring-cyan-500/20 focus-visible:outline-none [&::-webkit-details-marker]:hidden">
              <div className="min-w-0 flex-1 basis-40">
                <h2 className="text-lg font-semibold tracking-tight text-ink">
                  {t(`categories.${category}.title`)}
                </h2>
                <p className="mt-0.5 text-sm text-ink-soft">
                  {t(`categories.${category}.description`)}
                </p>
              </div>
              <span className="rounded-full bg-cyan-50 px-2.5 py-1 text-xs font-semibold text-cyan-800 sm:order-2">
                {countIn(category)}
              </span>
              <ChevronDownIcon className="h-5 w-5 shrink-0 text-cyan-600 transition-transform group-open:rotate-180 sm:order-3" />
              {/* Next to the category; on phones on a line of its own. */}
              {TRIAL && (
                <span className="w-full sm:order-1 sm:w-auto">
                  <button
                    type="button"
                    aria-label={quotes("buttonFor", {
                      category: t(`categories.${category}.title`),
                    })}
                    onClick={(event) => {
                      // Not a click on the category: don't open or close it.
                      event.preventDefault();
                      setQuoteFor(category);
                    }}
                    className="min-h-11 rounded-full border border-cyan-700 bg-white px-4 text-sm font-semibold text-cyan-700 transition-colors hover:bg-cyan-50"
                  >
                    {quotes("button")}
                  </button>
                </span>
              )}
            </summary>
            {countIn(category) === 0 && (
              <p className="px-5 pt-1 pb-5 text-ink-soft">
                {t.rich("empty", {
                  link: (chunks) => (
                    <Link
                      href="/for-businesses"
                      className="font-medium text-cyan-700 underline decoration-cyan-300 underline-offset-2 hover:text-cyan-600"
                    >
                      {chunks}
                    </Link>
                  ),
                })}
              </p>
            )}
            <ul className="grid gap-4 px-4 pt-1 pb-4 empty:hidden sm:grid-cols-2 sm:px-5 sm:pb-5">
              {listed && <BusinessCard business={listed} />}
              {contractors.map((contractor) => (
                <ContractorCard key={contractor.key} contractor={contractor} />
              ))}
            </ul>
          </details>
        );
      })}
      {quoteFor && (
        <QuoteDialog category={quoteFor} onClose={() => setQuoteFor(null)} />
      )}
    </div>
  );
}

function ContractorCard({ contractor }: { contractor: Contractor }) {
  const t = useTranslations("Contractors.items");
  const { key, name, person, brands, phones, emails, website, address } =
    contractor;

  return (
    <li className="rounded-2xl border border-border-soft bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-semibold text-ink">{name}</h3>
          {person && <p className="mt-0.5 text-sm text-ink-soft">{person}</p>}
        </div>
        {TRIAL && <SaveContractorButton id={key} name={name} />}
      </div>

      {brands && (
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {brands.map((brand) => (
            <li
              key={brand}
              className="rounded-full bg-cyan-50 px-2.5 py-1 text-xs font-medium text-cyan-800"
            >
              {brand}
            </li>
          ))}
        </ul>
      )}
      {t.has(key) && (
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">{t(key)}</p>
      )}

      <ul className="mt-4 space-y-1.5 border-t border-border-soft pt-4 text-sm">
        {phones?.map((phone) => (
          <li key={phone}>
            <a href={`tel:${phone.replace(/\s/g, "")}`} className={contactLink}>
              <PhoneIcon className="mt-0.5 h-4 w-4 shrink-0" />
              {phone}
            </a>
          </li>
        ))}
        {emails?.map((email) => (
          <li key={email}>
            <a href={`mailto:${email}`} className={contactLink}>
              <MailIcon className="mt-0.5 h-4 w-4 shrink-0" />
              {email}
            </a>
          </li>
        ))}
        {website && (
          <li>
            <a
              href={website}
              target="_blank"
              rel="noopener noreferrer"
              className={contactLink}
            >
              <GlobeIcon className="mt-0.5 h-4 w-4 shrink-0" />
              {new URL(website).hostname.replace(/^www\./, "")}
            </a>
          </li>
        )}
        {address && (
          <li className="flex items-start gap-2 text-ink-soft">
            <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-cyan-600" />
            {address}
          </li>
        )}
      </ul>
    </li>
  );
}

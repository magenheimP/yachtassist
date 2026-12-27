"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import {
  CONTRACTOR_CATEGORIES,
  contractorsIn,
  type Contractor,
  type ContractorCategory,
} from "@/lib/contractors";
import { CategorySearch } from "@/components/CategorySearch";
import { SaveContractorButton } from "@/components/SaveContractorButton";
import {
  ChevronDownIcon,
  GlobeIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
} from "@/components/icons";

const contactLink =
  "inline-flex min-w-0 items-start gap-2 text-cyan-700 wrap-anywhere hover:text-cyan-600";

// Only the categories show at first; tapping one opens its contractors right
// below it. Native <details>, so every contractor is still in the
// server-rendered HTML for search engines, and it works without JavaScript.
// Picking categories in the search field leaves only those, already open.
export function ContractorDirectory() {
  const t = useTranslations("Contractors");
  const [selected, setSelected] = useState<ContractorCategory[]>([]);

  const filtering = selected.length > 0;
  const shown = filtering
    ? CONTRACTOR_CATEGORIES.filter((category) => selected.includes(category))
    : CONTRACTOR_CATEGORIES;

  return (
    <div className="space-y-3">
      <div className="mb-6">
        <CategorySearch
          options={CONTRACTOR_CATEGORIES.map((category) => ({
            value: category,
            label: t(`categories.${category}.title`),
            description: t(`categories.${category}.description`),
            count: contractorsIn(category).length,
          }))}
          selected={selected}
          onChange={setSelected}
        />
      </div>
      {shown.map((category) => {
        const contractors = contractorsIn(category);
        return (
          <details
            // A new key starts it open when picked, closed in the full list.
            key={filtering ? `${category}-picked` : category}
            open={filtering || undefined}
            id={category}
            className="group scroll-mt-24 rounded-2xl border border-border-soft bg-white transition-colors open:bg-surface-alt hover:border-cyan-300"
          >
            <summary className="flex cursor-pointer list-none items-center gap-4 rounded-2xl px-5 py-4 focus-visible:ring-4 focus-visible:ring-cyan-500/20 focus-visible:outline-none [&::-webkit-details-marker]:hidden">
              <div className="min-w-0 flex-1">
                <h2 className="text-lg font-semibold tracking-tight text-ink">
                  {t(`categories.${category}.title`)}
                </h2>
                <p className="mt-0.5 text-sm text-ink-soft">
                  {t(`categories.${category}.description`)}
                </p>
              </div>
              <span className="rounded-full bg-cyan-50 px-2.5 py-1 text-xs font-semibold text-cyan-800">
                {contractors.length}
              </span>
              <ChevronDownIcon className="h-5 w-5 shrink-0 text-cyan-600 transition-transform group-open:rotate-180" />
            </summary>
            <ul className="grid gap-4 px-4 pt-1 pb-4 sm:grid-cols-2 sm:px-5 sm:pb-5">
              {contractors.map((contractor) => (
                <ContractorCard key={contractor.key} contractor={contractor} />
              ))}
            </ul>
          </details>
        );
      })}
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
        <SaveContractorButton id={key} name={name} />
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

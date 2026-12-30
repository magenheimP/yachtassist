"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { BusinessCard } from "@/components/BusinessCard";
import { QuoteDialog } from "@/components/QuoteDialog";
import { useProfilePreview } from "@/lib/profilePreview";

// Above the list of port agents: "Request a quote", and the agent who signed up
// in this browser (trial version, src/lib/profilePreview.ts).
export function PortAgentQuotes() {
  const t = useTranslations("Quotes");
  const contractors = useTranslations("Contractors");
  const [open, setOpen] = useState(false);
  const listing = useProfilePreview()?.listing;

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border-soft bg-surface-alt p-5">
        <p className="min-w-0 flex-1 basis-64 leading-relaxed text-ink-soft">
          {t("pitch")} {contractors("checkedNote")}
        </p>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="min-h-12 rounded-full bg-cyan-400 px-6 font-semibold text-navy-900 transition-colors hover:bg-cyan-300"
        >
          {t("button")}
        </button>
      </div>
      {listing?.kind === "agent" && (
        <ul className="mb-4 grid gap-4 sm:grid-cols-2">
          <BusinessCard business={listing} />
        </ul>
      )}
      {open && (
        <QuoteDialog category="portAgents" onClose={() => setOpen(false)} />
      )}
    </>
  );
}

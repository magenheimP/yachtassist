"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { BookmarkIcon } from "@/components/icons";
import {
  addSavedContractor,
  toggleSavedContractor,
  useProfilePreview,
} from "@/lib/profilePreview";

// Saves a contractor to the captain's profile. For someone not signed in, it
// still saves, then goes to Sign up.
export function SaveContractorButton({
  id,
  name,
}: {
  id: string;
  name: string;
}) {
  const t = useTranslations("Contractors.save");
  const router = useRouter();
  const preview = useProfilePreview();
  const saved = preview?.saved.includes(id) ?? false;

  if (preview?.business) return null; // Only captains save contractors.

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={t("label", { name })}
      onClick={() => {
        if (preview?.profile) {
          toggleSavedContractor(id);
        } else {
          addSavedContractor(id);
          router.push("/sign-up");
        }
      }}
      className={`-mt-1 -mr-1 inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border border-cyan-700 pr-3.5 pl-2.5 text-sm font-semibold transition-colors ${
        saved
          ? "bg-cyan-700 text-white hover:bg-cyan-800"
          : "bg-white text-cyan-700 hover:bg-cyan-50"
      }`}
    >
      <BookmarkIcon className={`h-4 w-4 ${saved ? "fill-current" : ""}`} />
      {saved ? t("saved") : t("save")}
    </button>
  );
}

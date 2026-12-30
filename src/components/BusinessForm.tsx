"use client";

import { useId, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { control, fieldLabel } from "@/components/CalculatorParts";
import { PhotoField, PhotosField } from "@/components/PhotoField";
import { TextField } from "@/components/TextField";
import {
  AREAS,
  BUSINESS_FORMS,
  BUSINESS_KINDS,
  cleanWebsite,
  MAX_WORK_PHOTOS,
  type Business,
} from "@/lib/business";
import { CONTRACTOR_CATEGORIES } from "@/lib/contractors";

// A contractor's or port agent's profile. `onSave` returns false if it couldn't
// be kept.
export function BusinessForm({
  business,
  onSave,
  onCancel,
}: {
  business: Business;
  onSave: (business: Business) => boolean;
  onCancel?: () => void;
}) {
  const t = useTranslations("Business");
  const categories = useTranslations("Contractors.categories");
  const common = useTranslations("Profile.form");
  const aboutId = useId();
  const [draft, setDraft] = useState(business);
  // A person is asked about themselves, not "your business".
  const wording = draft.form === "individual" ? "individual" : "company";
  const [error, setError] = useState<
    "form" | "category" | "website" | "save" | null
  >(null);

  function set(changes: Partial<Business>) {
    setDraft((current) => ({ ...current, ...changes }));
    setError(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const isAgent = draft.kind === "agent";
    if (!draft.form) return setError("form");
    if (!isAgent && draft.categories.length === 0) return setError("category");
    const website = cleanWebsite(draft.website);
    if (draft.website.trim() && !website) return setError("website");
    const ok = onSave({
      ...draft,
      name: draft.name.trim(),
      website,
      categories: isAgent ? [] : draft.categories,
    });
    setError(ok ? null : "save");
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <Choices
        type="radio"
        label={t("form.kind")}
        options={BUSINESS_KINDS.map((value) => ({
          value,
          label: t(`kinds.${value}`),
        }))}
        selected={[draft.kind]}
        onToggle={(kind) => set({ kind })}
      />

      <Choices
        type="radio"
        label={t("form.form")}
        options={BUSINESS_FORMS.map((value) => ({
          value,
          label: t(`forms.${value}`),
        }))}
        selected={draft.form ? [draft.form] : []}
        onToggle={(form) => set({ form })}
      />

      {draft.kind === "contractor" && (
        <Choices
          type="checkbox"
          label={t("form.categories")}
          options={CONTRACTOR_CATEGORIES.map((value) => ({
            value,
            label: categories(`${value}.title`),
          }))}
          selected={draft.categories}
          onToggle={(value) =>
            set({ categories: toggle(draft.categories, value) })
          }
        />
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label={t(`form.name.${wording}`)}
          required
          pattern=".*\S.*"
          autoComplete={wording === "individual" ? "name" : "organization"}
          value={draft.name}
          onChange={(event) => set({ name: event.target.value })}
        />
        <TextField
          label={t("form.email")}
          type="email"
          required
          autoComplete="email"
          maxLength={254}
          value={draft.email}
          onChange={(event) => set({ email: event.target.value })}
        />
        <div>
          <TextField
            label={t("form.phone")}
            type="tel"
            required
            autoComplete="tel"
            placeholder="+382 …"
            value={draft.phone}
            onChange={(event) => set({ phone: event.target.value })}
          />
          <Check
            label={t("form.whatsapp")}
            checked={draft.whatsapp}
            onChange={(whatsapp) => set({ whatsapp })}
          />
        </div>
        <TextField
          label={t("form.website")}
          inputMode="url"
          autoComplete="url"
          value={draft.website}
          onChange={(event) => set({ website: event.target.value })}
        />
      </div>

      <PhotoField
        label={t(`form.logo.${wording}`)}
        photo={draft.logo}
        maxSize={300}
        onChange={(logo) => set({ logo })}
      />

      <div>
        <label htmlFor={aboutId} className={fieldLabel}>
          {t(`form.about.${wording}`)}
        </label>
        <textarea
          id={aboutId}
          rows={4}
          maxLength={800}
          placeholder={t("form.aboutPlaceholder")}
          value={draft.about}
          onChange={(event) => set({ about: event.target.value })}
          className={`${control} mt-2.5`}
        />
      </div>

      <Choices
        type="checkbox"
        label={t("form.areas")}
        options={AREAS.map((value) => ({ value, label: value }))}
        selected={draft.areas}
        onToggle={(value) => set({ areas: toggle(draft.areas, value) })}
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label={t("form.brands")}
          placeholder={t("form.brandsPlaceholder")}
          value={draft.brands}
          onChange={(event) => set({ brands: event.target.value })}
        />
        <TextField
          label={t("form.languages")}
          placeholder={t("form.languagesPlaceholder")}
          value={draft.languages}
          onChange={(event) => set({ languages: event.target.value })}
        />
      </div>
      <Check
        label={t(`form.urgent.${wording}`)}
        checked={draft.urgent}
        onChange={(urgent) => set({ urgent })}
      />

      <PhotosField
        label={t("form.photos")}
        photos={draft.photos}
        max={MAX_WORK_PHOTOS}
        onChange={(photos) => set({ photos })}
      />

      <div className="border-t border-border-soft pt-6">
        {business.verified && (
          <p className="mb-4 text-sm leading-relaxed text-ink-soft">
            {t("form.recheckNote")}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            className="min-h-12 rounded-full bg-cyan-400 px-8 font-semibold text-navy-900 transition-colors hover:bg-cyan-300"
          >
            {business.name ? common("save") : t("form.submit")}
          </button>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="min-h-12 px-4 font-semibold text-ink-soft hover:text-ink"
            >
              {common("cancel")}
            </button>
          )}
        </div>
        {error && (
          <p role="alert" className="mt-3 text-sm font-medium text-red-700">
            {error === "save" ? common("saveError") : t(`form.errors.${error}`)}
          </p>
        )}
      </div>
    </form>
  );
}

function toggle<T>(list: T[], value: T) {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}

function Choices<T extends string>({
  type,
  label,
  options,
  selected,
  onToggle,
}: {
  type: "radio" | "checkbox";
  label: string;
  options: { value: T; label: string }[];
  selected: readonly T[];
  onToggle: (value: T) => void;
}) {
  const name = useId();
  return (
    <fieldset>
      <legend className={fieldLabel}>{label}</legend>
      <div className="mt-2.5 flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option.value}
            className="flex min-h-11 cursor-pointer items-center rounded-full border border-border-soft bg-card px-4 text-sm font-medium text-ink transition-colors hover:border-cyan-300 has-[:checked]:border-accent has-[:checked]:bg-cyan-400 has-[:checked]:text-navy-900 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-cyan-500/30"
          >
            <input
              type={type}
              name={name}
              checked={selected.includes(option.value)}
              onChange={() => onToggle(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Check({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="mt-2 flex min-h-11 cursor-pointer items-center gap-3 text-sm font-medium text-ink">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="h-5 w-5 shrink-0 accent-accent"
      />
      {label}
    </label>
  );
}

"use client";

import { useId, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { control, fieldLabel, SelectField } from "@/components/CalculatorParts";
import { PhotoField } from "@/components/PhotoField";
import { TextField } from "@/components/TextField";
import { newYacht, type Profile, type Yacht } from "@/lib/profilePreview";
import { BOAT_TYPES } from "@/lib/signupOptions";
import { VIGNETTE_USES } from "@/lib/vignette";

const sectionHeading = "text-xl font-medium tracking-tight text-ink";

// Edits a copy of the profile; `onSave` returns false if it couldn't be kept.
export function ProfileForm({
  profile,
  onSave,
  onCancel,
}: {
  profile: Profile;
  onSave: (profile: Profile) => boolean;
  onCancel?: () => void;
}) {
  const t = useTranslations("Profile");
  const uses = useTranslations("Vignette.form.uses");
  const types = useTranslations("SignUp.boatTypes");
  const aboutId = useId();
  const [draft, setDraft] = useState(profile);
  const [failed, setFailed] = useState(false);

  const set = (changes: Partial<Profile>) =>
    setDraft((current) => ({ ...current, ...changes }));
  const setYacht = (id: string, changes: Partial<Yacht>) =>
    setDraft((current) => ({
      ...current,
      yachts: current.yachts.map((yacht) =>
        yacht.id === id ? { ...yacht, ...changes } : yacht,
      ),
    }));

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFailed(!onSave({ ...draft, name: draft.name.trim() }));
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-10">
      <section className="space-y-5">
        <PhotoField
          label={t("form.yourPhoto")}
          photo={draft.photo}
          maxSize={400}
          onChange={(photo) => set({ photo })}
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            label={t("form.name")}
            required
            pattern=".*\S.*"
            autoComplete="name"
            value={draft.name}
            onChange={(event) => set({ name: event.target.value })}
          />
          <TextField
            label={t("form.country")}
            autoComplete="country-name"
            value={draft.country}
            onChange={(event) => set({ country: event.target.value })}
          />
          <TextField
            label={t("email")}
            type="email"
            required
            autoComplete="email"
            maxLength={254}
            value={draft.email}
            onChange={(event) => set({ email: event.target.value })}
          />
          <TextField
            label={t("phone")}
            type="tel"
            autoComplete="tel"
            value={draft.phone}
            onChange={(event) => set({ phone: event.target.value })}
          />
          <TextField
            label={t("experience")}
            placeholder={t("form.experiencePlaceholder")}
            value={draft.experience}
            onChange={(event) => set({ experience: event.target.value })}
          />
          <TextField
            label={t("languages")}
            placeholder={t("form.languagesPlaceholder")}
            value={draft.languages}
            onChange={(event) => set({ languages: event.target.value })}
          />
        </div>
        <div>
          <label htmlFor={aboutId} className={fieldLabel}>
            {t("about")}
          </label>
          <textarea
            id={aboutId}
            rows={4}
            maxLength={600}
            value={draft.about}
            onChange={(event) => set({ about: event.target.value })}
            className={`${control} mt-2.5`}
          />
        </div>
      </section>

      <section>
        <h2 className={sectionHeading}>{t("yachts")}</h2>
        <div className="mt-5 space-y-5">
          {draft.yachts.map((yacht) => (
            <div
              key={yacht.id}
              className="space-y-5 rounded-2xl border border-border-soft p-5 sm:p-6"
            >
              <PhotoField
                label={t("form.yachtPhoto")}
                photo={yacht.photo}
                maxSize={900}
                onChange={(photo) => setYacht(yacht.id, { photo })}
              />
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField
                  label={t("form.yachtName")}
                  required
                  pattern=".*\S.*"
                  value={yacht.name}
                  onChange={(event) =>
                    setYacht(yacht.id, { name: event.target.value })
                  }
                />
                <TextField
                  label={t("yacht.make")}
                  maxLength={60}
                  placeholder={t("form.makePlaceholder")}
                  value={yacht.make}
                  onChange={(event) =>
                    setYacht(yacht.id, { make: event.target.value })
                  }
                />
                <TextField
                  label={t("yacht.model")}
                  maxLength={60}
                  placeholder={t("form.modelPlaceholder")}
                  value={yacht.model}
                  onChange={(event) =>
                    setYacht(yacht.id, { model: event.target.value })
                  }
                />
                <SelectField
                  id={`yacht-type-${yacht.id}`}
                  label={t("yacht.type")}
                  placeholder={t("form.select")}
                  value={yacht.type}
                  onChange={(type) => setYacht(yacht.id, { type })}
                  options={BOAT_TYPES.map((value) => ({
                    value,
                    label: types(value),
                  }))}
                />
                <TextField
                  label={t("form.length")}
                  type="number"
                  inputMode="decimal"
                  min={1}
                  max={200}
                  step={0.01}
                  value={yacht.length}
                  onChange={(event) =>
                    setYacht(yacht.id, { length: event.target.value })
                  }
                />
                <TextField
                  label={t("yacht.flag")}
                  value={yacht.flag}
                  onChange={(event) =>
                    setYacht(yacht.id, { flag: event.target.value })
                  }
                />
                <SelectField
                  id={`yacht-use-${yacht.id}`}
                  label={t("yacht.use")}
                  placeholder={t("form.select")}
                  value={yacht.use}
                  onChange={(use) => setYacht(yacht.id, { use })}
                  options={VIGNETTE_USES.map((value) => ({
                    value,
                    label: uses(value),
                  }))}
                />
              </div>
              <button
                type="button"
                onClick={() =>
                  set({
                    yachts: draft.yachts.filter(({ id }) => id !== yacht.id),
                  })
                }
                className="min-h-11 text-sm font-semibold text-ink-soft hover:text-ink"
              >
                {t("form.removeYacht")}
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => set({ yachts: [...draft.yachts, newYacht()] })}
            className="min-h-11 rounded-full border border-cyan-700 px-5 text-sm font-semibold text-cyan-700 transition-colors hover:bg-cyan-50"
          >
            {draft.yachts.length
              ? t("form.addAnotherYacht")
              : t("form.addYacht")}
          </button>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-3 border-t border-border-soft pt-6">
        <button
          type="submit"
          className="min-h-12 rounded-full bg-cyan-700 px-8 font-semibold text-white transition-colors hover:bg-cyan-800"
        >
          {t("form.save")}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="min-h-12 px-4 font-semibold text-ink-soft hover:text-ink"
          >
            {t("form.cancel")}
          </button>
        )}
        {failed && (
          <p role="alert" className="w-full text-sm font-medium text-red-700">
            {t("form.saveError")}
          </p>
        )}
      </div>
    </form>
  );
}

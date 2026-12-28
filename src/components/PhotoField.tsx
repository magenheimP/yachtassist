"use client";

import { useId, useState } from "react";
import { useTranslations } from "next-intl";
import { fieldLabel } from "@/components/CalculatorParts";
import { shrinkPhoto } from "@/lib/shrinkPhoto";

export function PhotoField({
  label,
  photo,
  maxSize,
  onChange,
}: {
  label: string;
  photo: string;
  maxSize: number;
  onChange: (photo: string) => void;
}) {
  const t = useTranslations("Profile.form");
  const id = useId();
  const [failed, setFailed] = useState(false);

  return (
    <div>
      <p className={fieldLabel}>{label}</p>
      <div className="mt-2.5 flex flex-wrap items-center gap-3">
        {photo && (
          // A photo kept in the browser: nothing for next/image to optimise.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photo}
            alt=""
            className="h-16 w-16 rounded-xl object-cover"
          />
        )}
        <input
          id={id}
          type="file"
          accept="image/*"
          className="peer sr-only"
          onChange={async (event) => {
            const input = event.target;
            const file = input.files?.[0];
            if (!file) return;
            try {
              onChange(await shrinkPhoto(file, maxSize));
              setFailed(false);
            } catch {
              setFailed(true);
            }
            input.value = "";
          }}
        />
        <label
          htmlFor={id}
          className="flex min-h-11 cursor-pointer items-center rounded-full border border-cyan-700 px-5 text-sm font-semibold text-cyan-700 transition-colors peer-focus-visible:ring-4 peer-focus-visible:ring-cyan-500/30 hover:bg-cyan-50"
        >
          {photo ? t("changePhoto") : t("addPhoto")}
          <span className="sr-only">: {label}</span>
        </label>
        {photo && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="min-h-11 px-2 text-sm font-semibold text-ink-soft hover:text-ink"
          >
            {t("removePhoto")}
          </button>
        )}
      </div>
      {failed && (
        <p role="alert" className="mt-2 text-sm font-medium text-red-700">
          {t("photoError")}
        </p>
      )}
    </div>
  );
}

// Several photos: thumbnails to remove one by one, and a button to add more.
export function PhotosField({
  label,
  photos,
  max,
  onChange,
}: {
  label: string;
  photos: string[];
  max: number;
  onChange: (photos: string[]) => void;
}) {
  const t = useTranslations("Profile.form");
  const id = useId();
  const [failed, setFailed] = useState(false);

  return (
    <div>
      <p className={fieldLabel}>{label}</p>
      <ul className={`flex flex-wrap gap-3 ${photos.length ? "mt-2.5" : ""}`}>
        {photos.map((photo, index) => (
          <li key={photo.slice(-60)} className="text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo}
              alt=""
              className="h-20 w-20 rounded-xl object-cover"
            />
            <button
              type="button"
              onClick={() => onChange(photos.filter((_, i) => i !== index))}
              className="min-h-9 text-xs font-semibold text-ink-soft hover:text-ink"
            >
              {t("removePhoto")}
              <span className="sr-only"> {index + 1}</span>
            </button>
          </li>
        ))}
      </ul>
      {photos.length < max && (
        <div className="mt-2.5">
          <input
            id={id}
            type="file"
            accept="image/*"
            multiple
            className="peer sr-only"
            onChange={async (event) => {
              const input = event.target;
              const files = Array.from(input.files ?? []);
              try {
                const added = await Promise.all(
                  files
                    .slice(0, max - photos.length)
                    .map((file) => shrinkPhoto(file, 900)),
                );
                onChange([...photos, ...added]);
                setFailed(false);
              } catch {
                setFailed(true);
              }
              input.value = "";
            }}
          />
          <label
            htmlFor={id}
            className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-cyan-700 px-5 text-sm font-semibold text-cyan-700 transition-colors peer-focus-visible:ring-4 peer-focus-visible:ring-cyan-500/30 hover:bg-cyan-50"
          >
            {t("addPhotos", { count: max - photos.length })}
          </label>
        </div>
      )}
      {failed && (
        <p role="alert" className="mt-2 text-sm font-medium text-red-700">
          {t("photoError")}
        </p>
      )}
    </div>
  );
}

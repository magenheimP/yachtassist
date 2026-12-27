"use client";

import { useId, useState } from "react";
import { useTranslations } from "next-intl";
import { fieldLabel } from "@/components/CalculatorParts";

// Shrinks a picked photo to a small JPEG, so a few fit in the browser's storage.
async function shrink(file: File, maxSize: number) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("no_canvas");
  // JPEG has no transparency; without this it would turn black.
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.8);
}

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
          <img src={photo} alt="" className="h-16 w-16 rounded-xl object-cover" />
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
              onChange(await shrink(file, maxSize));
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

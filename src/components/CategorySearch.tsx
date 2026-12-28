"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { CloseIcon, SearchIcon } from "@/components/icons";

export type CategorySearchOption<T extends string> = {
  value: T;
  label: string;
  description: string;
  count: number;
};

// A search field that picks one or more categories: typing narrows the list
// under it, and the picked ones show as removable chips. The list stays open
// between picks; Done, Escape, tapping outside, or tabbing away closes it.
// Focus stays in the field, and arrow keys and Enter work through
// aria-activedescendant.
export function CategorySearch<T extends string>({
  options,
  selected,
  onChange,
  placeholder,
}: {
  placeholder: string;
  options: CategorySearchOption<T>[];
  selected: T[];
  onChange: (selected: T[]) => void;
}) {
  const t = useTranslations("Contractors.search");
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const id = useId();

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = options.filter(({ label, description }) => {
    const text = `${label} ${description}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });

  useEffect(() => {
    if (!open) return;
    function handlePointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) close();
    }
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  function close() {
    setOpen(false);
    setQuery("");
    setActiveIndex(-1);
  }

  function toggle(value: T) {
    onChange(
      selected.includes(value)
        ? selected.filter((item) => item !== value)
        : [...selected, value],
    );
    setQuery("");
    setActiveIndex(-1);
  }

  function moveTo(index: number) {
    if (matches.length === 0) return;
    const next = Math.min(Math.max(index, 0), matches.length - 1);
    setOpen(true);
    setActiveIndex(next);
    listRef.current?.children[next]?.scrollIntoView({ block: "nearest" });
  }

  return (
    <div>
      <div
        ref={rootRef}
        className="relative"
        onBlur={(event) => {
          if (
            event.relatedTarget &&
            !event.currentTarget.contains(event.relatedTarget)
          )
            close();
        }}
      >
        <SearchIcon className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-cyan-600" />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-label={t("label")}
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={
            open && matches[activeIndex]
              ? `${id}-${matches[activeIndex].value}`
              : undefined
          }
          autoComplete="off"
          placeholder={placeholder}
          value={query}
          onClick={() => setOpen(true)}
          onChange={(event) => {
            setQuery(event.target.value);
            setActiveIndex(event.target.value.trim() ? 0 : -1);
            setOpen(true);
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              moveTo(activeIndex + 1);
            } else if (event.key === "ArrowUp") {
              event.preventDefault();
              moveTo(activeIndex - 1);
            } else if (event.key === "Enter") {
              event.preventDefault();
              if (open && matches[activeIndex])
                toggle(matches[activeIndex].value);
            } else if (event.key === "Escape") {
              close();
            }
          }}
          className="w-full rounded-2xl border border-border-soft bg-white py-3.5 pr-4 pl-12 text-base text-ink placeholder:text-ink-soft focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10 focus:outline-none"
        />

        <div
          hidden={!open}
          className="absolute inset-x-0 top-full z-20 mt-2 rounded-2xl border border-border-soft bg-white shadow-xl shadow-navy-900/10"
        >
          <div
            ref={listRef}
            id={`${id}-list`}
            role="listbox"
            aria-multiselectable
            aria-label={t("label")}
            className="max-h-72 overflow-y-auto overscroll-contain p-1.5"
          >
            {matches.map(({ value, label, count }, index) => {
              const isSelected = selected.includes(value);
              return (
                <div
                  key={value}
                  id={`${id}-${value}`}
                  role="option"
                  aria-selected={isSelected}
                  // Keeps the focus (and the phone keyboard) as it is.
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => toggle(value)}
                  className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-[15px] hover:bg-surface-alt ${
                    index === activeIndex ? "bg-surface-alt" : ""
                  } ${isSelected ? "font-semibold text-cyan-700" : "font-medium text-ink"}`}
                >
                  <span
                    aria-hidden
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-xs ${
                      isSelected
                        ? "border-cyan-600 bg-cyan-600 text-white"
                        : "border-border-soft bg-white"
                    }`}
                  >
                    {isSelected && "✓"}
                  </span>
                  <span className="min-w-0 flex-1">{label}</span>
                  <span className="text-xs font-medium text-ink-soft">
                    {count}
                  </span>
                </div>
              );
            })}
          </div>
          {matches.length === 0 && (
            <p role="status" className="px-4 pb-4 text-sm text-ink-soft">
              {t("noMatches")}
            </p>
          )}
          <div className="border-t border-border-soft p-1.5">
            <button
              type="button"
              onClick={() => {
                close();
                inputRef.current?.blur();
              }}
              className="min-h-11 w-full rounded-xl text-sm font-semibold text-cyan-700 hover:bg-surface-alt focus-visible:ring-2 focus-visible:ring-cyan-500/40 focus-visible:outline-none"
            >
              {t("done")}
            </button>
          </div>
        </div>
      </div>

      {selected.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {options
            .filter(({ value }) => selected.includes(value))
            .map(({ value, label }) => (
              <button
                key={value}
                type="button"
                aria-label={t("remove", { category: label })}
                onClick={() => toggle(value)}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-cyan-600 px-3.5 py-1.5 text-sm font-medium text-white transition-colors hover:bg-cyan-700"
              >
                {label}
                <CloseIcon className="h-4 w-4 shrink-0" />
              </button>
            ))}
          <button
            type="button"
            onClick={() => onChange([])}
            className="min-h-9 px-2 text-sm font-medium text-cyan-700 underline decoration-cyan-300 underline-offset-2 hover:text-cyan-600"
          >
            {t("showAll")}
          </button>
        </div>
      )}
    </div>
  );
}

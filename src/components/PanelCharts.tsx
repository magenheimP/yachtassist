"use client";

import { useFormatter, useTranslations } from "next-intl";

const DAY = 24 * 60 * 60 * 1000;

// Visitors per week as columns: hover, tap or tab to a column for its number, or
// open the table below.
export function WeeklyVisitors({
  weeks,
  now,
}: {
  weeks: number[];
  now: number;
}) {
  const t = useTranslations("Control.visitors");
  const format = useFormatter();
  const step = 250;
  const top = Math.ceil(Math.max(...weeks) / step) * step;
  const rows = weeks.map((count, index) => ({
    count,
    label: format.dateTime(new Date(now - (weeks.length - index) * 7 * DAY), {
      day: "numeric",
      month: "short",
    }),
  }));

  return (
    <div>
      <div className="relative mt-8 ml-9 h-44">
        {[0, step, top].map((value) => (
          <div
            key={value}
            aria-hidden
            className="absolute inset-x-0 border-t border-border-soft"
            style={{ bottom: `${(value / top) * 100}%` }}
          >
            <span className="absolute right-full -translate-y-1/2 pr-2 text-xs tabular-nums text-ink-soft">
              {format.number(value)}
            </span>
          </div>
        ))}
        <ul className="absolute inset-0 flex items-end">
          {rows.map(({ count, label }, index) => {
            const last = index === rows.length - 1;
            return (
              <li
                key={label}
                tabIndex={0}
                aria-label={t("week", { date: label, count })}
                className="group relative flex h-full flex-1 items-end justify-center px-px outline-none"
              >
                <span
                  className="relative w-full max-w-6 rounded-t bg-cyan-400 transition-colors group-hover:bg-white group-focus-visible:bg-white"
                  style={{ height: `${(count / top) * 100}%` }}
                >
                  {last && (
                    <span className="absolute bottom-full left-1/2 -translate-x-1/2 pb-1 text-sm font-semibold text-ink group-hover:opacity-0 group-focus:opacity-0">
                      {count}
                    </span>
                  )}
                </span>
                <span
                  aria-hidden
                  className={`pointer-events-none absolute -top-7 z-10 hidden rounded-lg border border-white/20 bg-navy-900 px-3 py-1.5 text-xs whitespace-nowrap text-white group-hover:block group-focus:block ${
                    index < 3
                      ? "left-0"
                      : index > rows.length - 4
                        ? "right-0"
                        : ""
                  }`}
                >
                  {t("week", { date: label, count })}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
      <div aria-hidden className="mt-2 ml-9 flex text-xs text-ink-soft">
        {rows.map(({ label }, index) => (
          <span key={label} className="flex-1 text-center whitespace-nowrap">
            <span className={index % 3 === 0 ? "" : "hidden"}>{label}</span>
          </span>
        ))}
      </div>
      <details className="mt-4 text-sm">
        <summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-accent">
          {t("table")}
        </summary>
        <table className="w-full max-w-xs tabular-nums">
          <thead className="text-left text-ink-soft">
            <tr>
              <th className="py-1 font-medium">{t("weekFrom")}</th>
              <th className="py-1 text-right font-medium">{t("count")}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ label, count }) => (
              <tr key={label} className="border-t border-border-soft">
                <td className="py-1.5">{label}</td>
                <td className="py-1.5 text-right">{count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}

// A short ranked list with a bar behind each number.
export function RankedBars({
  items,
}: {
  items: { label: string; count: number }[];
}) {
  const format = useFormatter();
  const max = Math.max(...items.map(({ count }) => count));
  return (
    <ul className="mt-4 space-y-3">
      {items.map(({ label, count }) => (
        <li key={label} className="text-sm">
          <div className="flex justify-between gap-4">
            <span className="text-ink">{label}</span>
            <span className="font-semibold tabular-nums text-ink">
              {format.number(count)}
            </span>
          </div>
          <div
            aria-hidden
            className="mt-1.5 h-2 rounded-r bg-cyan-400"
            style={{ width: `${(count / max) * 100}%` }}
          />
        </li>
      ))}
    </ul>
  );
}

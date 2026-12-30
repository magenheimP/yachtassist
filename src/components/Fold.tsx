import type { ReactNode } from "react";
import { ChevronDownIcon } from "@/components/icons";

// A section that opens on a tap, like the categories on Contractors.
export function Fold({
  id,
  title,
  text,
  count,
  children,
}: {
  id?: string;
  title: string;
  text: string;
  count: number;
  children: ReactNode;
}) {
  return (
    <details
      id={id}
      className="group scroll-mt-24 rounded-2xl border border-border-soft bg-card transition-colors open:bg-surface-alt hover:border-cyan-300"
    >
      <summary className="flex cursor-pointer list-none items-center gap-4 rounded-2xl px-5 py-4 focus-visible:ring-4 focus-visible:ring-cyan-500/20 focus-visible:outline-none [&::-webkit-details-marker]:hidden">
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-semibold tracking-tight text-ink">
            {title}
          </h2>
          <p className="mt-0.5 text-sm text-ink-soft">{text}</p>
        </div>
        <span className="rounded-full bg-cyan-50 px-2.5 py-1 text-xs font-semibold text-accent">
          {count}
        </span>
        <ChevronDownIcon className="h-5 w-5 shrink-0 text-accent transition-transform group-open:rotate-180" />
      </summary>
      <div className="px-5 pt-1 pb-5">{children}</div>
    </details>
  );
}

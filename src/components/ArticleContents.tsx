import { useTranslations } from "next-intl";
import { articleSections } from "@/components/ArticleBody";
import { ChevronDownIcon } from "@/components/icons";

// "On this page" for the long guide articles: closed until tapped, one link per
// "## " heading. Only below lg; short articles don't get one.
export function ArticleContents({ body }: { body: string }) {
  const t = useTranslations("Hub");
  const sections = articleSections(body);
  if (sections.length < 3) return null;

  return (
    <nav aria-label={t("onThisPage")} className="mb-8 lg:hidden">
      <details className="group rounded-2xl border border-border-soft bg-white">
        <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 font-semibold text-ink focus-visible:ring-4 focus-visible:ring-cyan-500/20 focus-visible:outline-none [&::-webkit-details-marker]:hidden">
          {t("onThisPage")}
          <ChevronDownIcon className="h-5 w-5 shrink-0 text-cyan-600 transition-transform group-open:rotate-180" />
        </summary>
        <ul className="px-5 pb-3">
          {sections.map(({ id, title }) => (
            <li key={id} className="border-t border-border-soft">
              <a
                href={`#${id}`}
                className="flex min-h-11 items-center py-2 text-cyan-700 hover:text-cyan-600"
              >
                {title}
              </a>
            </li>
          ))}
        </ul>
      </details>
    </nav>
  );
}

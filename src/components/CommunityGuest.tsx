import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

// What visitors without a captain's profile see instead of the forum or the
// chat: what it's for, how to join, and its sections or rooms.
export function CommunityGuest({
  title,
  text,
  canSignUp,
  topics,
}: {
  title: string;
  text: string;
  canSignUp: boolean;
  topics: { name: string; text: string }[];
}) {
  const t = useTranslations("Community");
  return (
    <div>
      <div className="rounded-2xl border border-border-soft bg-surface-alt p-6 sm:p-8">
        <h2 className="text-2xl font-medium tracking-tight text-ink">
          {title}
        </h2>
        <p className="mt-2 leading-relaxed text-ink-soft">{text}</p>
        {canSignUp && (
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link
              href="/sign-up"
              className="inline-flex min-h-12 items-center rounded-full bg-cyan-700 px-7 font-semibold text-white transition-colors hover:bg-cyan-800"
            >
              {t("signUp")}
            </Link>
            <Link
              href="/log-in"
              className="inline-flex min-h-11 items-center font-semibold text-cyan-700 underline decoration-cyan-300 underline-offset-2 hover:text-cyan-600"
            >
              {t("logIn")}
            </Link>
          </div>
        )}
      </div>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {topics.map((topic) => (
          <li
            key={topic.name}
            className="rounded-2xl border border-border-soft bg-white p-5"
          >
            <p className="font-semibold text-ink">{topic.name}</p>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">
              {topic.text}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

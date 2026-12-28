"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ChevronDownIcon, InfoIcon } from "@/components/icons";
import {
  CHAT_CHANNELS,
  SAMPLE_CAPTAINS,
  SAMPLE_CHAT,
  type ChatChannel,
  type SampleCaptain,
} from "@/content/sampleChat";
import { useProfilePreview, type Profile } from "@/lib/profilePreview";

// The Community page's chat, with mIRC's layout in the site's own style: who's in the room on the left,
// the conversation in the middle, rooms on the right. On
// phones the rooms are tabs on top and the people open from a button. Trial version: the conversation is invented
// (src/content/sampleChat.ts), and what you write stays on the page until you
// leave it. Only for captains with a (trial) profile; others see what it is.
export function CommunityChat() {
  const preview = useProfilePreview();
  if (!preview) return <div className="min-h-[34rem]" />;
  return preview.profile ? (
    <Chat profile={preview.profile} />
  ) : (
    <Guest canSignUp={!preview.business} />
  );
}

function Guest({ canSignUp }: { canSignUp: boolean }) {
  const t = useTranslations("Community");
  return (
    <div>
      <div className="rounded-2xl border border-border-soft bg-surface-alt p-6 sm:p-8">
        <h2 className="text-2xl font-medium tracking-tight text-ink">
          {t("guestTitle")}
        </h2>
        <p className="mt-2 leading-relaxed text-ink-soft">{t("guestText")}</p>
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
              className="font-semibold text-cyan-700 underline decoration-cyan-300 underline-offset-2 hover:text-cyan-600"
            >
              {t("logIn")}
            </Link>
          </div>
        )}
      </div>
      <ul className="mt-6 grid gap-4 sm:grid-cols-3">
        {CHAT_CHANNELS.map((channel) => (
          <li
            key={channel}
            className="rounded-2xl border border-border-soft bg-white p-5"
          >
            <p className="font-semibold text-ink">
              {t(`channels.${channel}.name`)}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">
              {t(`channels.${channel}.topic`)}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

type OwnMessage = { id: number; time: string; text: string };

function Chat({ profile }: { profile: Profile }) {
  const t = useTranslations("Community");
  const [channel, setChannel] = useState<ChatChannel>("general");
  const [read, setRead] = useState<ChatChannel[]>(["general"]);
  const [sent, setSent] = useState<Record<ChatChannel, OwnMessage[]>>({
    general: [],
    bokaBay: [],
    help: [],
  });
  const [draft, setDraft] = useState("");
  const [captain, setCaptain] = useState<SampleCaptain | null>(null);
  const [reported, setReported] = useState(false);
  const [showOnline, setShowOnline] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);

  const myName = profile.name.trim().split(/\s+/)[0] || t("you");
  const myYacht = profile.yachts[0]?.name;
  const own = sent[channel];

  // Newest message in view, on opening a channel and after writing.
  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [channel, own.length]);

  function openChannel(next: ChatChannel) {
    setChannel(next);
    setRead((current) => [...current, next]);
    setCaptain(null);
  }

  function openCaptain(name: SampleCaptain) {
    setCaptain(name);
    setReported(false);
    setShowOnline(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    const time = new Date().toTimeString().slice(0, 5);
    setSent((current) => ({
      ...current,
      [channel]: [
        ...current[channel],
        { id: current[channel].length, time, text },
      ],
    }));
    setDraft("");
  }

  const { lines, online } = SAMPLE_CHAT[channel];
  // Everyone in the room, you included.
  const onlineCount = (key: ChatChannel) => SAMPLE_CHAT[key].online.length + 1;

  const onlineList = (
    <ul>
      <li className="px-2 py-1">
        <p className="font-semibold wrap-anywhere text-cyan-800">
          {t("me", { name: myName })}
        </p>
        {myYacht && (
          <p className="text-xs wrap-anywhere text-ink-soft">{myYacht}</p>
        )}
      </li>
      {online.map((name) => (
        <li key={name}>
          <button
            type="button"
            onClick={() => openCaptain(name)}
            className="min-h-11 w-full rounded-lg px-2 py-1 text-left transition-colors hover:bg-cyan-50"
          >
            <span
              className={`block font-semibold ${SAMPLE_CAPTAINS[name].color}`}
            >
              {name}
            </span>
            <span className="block text-xs text-ink-soft">
              {SAMPLE_CAPTAINS[name].yacht}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <div>
      <p className="mb-5 flex gap-3 rounded-2xl bg-cyan-50 px-5 py-4 text-sm leading-relaxed text-ink-soft">
        <InfoIcon className="mt-0.5 h-5 w-5 shrink-0 text-cyan-700" />
        <span>{t("trialNote")}</span>
      </p>

      <div className="flex h-[min(44rem,calc(100dvh-7rem))] min-h-[30rem] flex-col overflow-hidden rounded-2xl border border-border-soft bg-white lg:flex-row">
        <nav
          aria-label={t("channelsLabel")}
          className="flex shrink-0 gap-1 overflow-x-auto border-b border-border-soft bg-surface-alt p-2 lg:order-3 lg:w-48 lg:flex-col lg:border-b-0 lg:border-l"
        >
          <h2 className="hidden px-2 pt-1 pb-1.5 text-sm font-semibold text-ink-soft lg:block">
            {t("channelsLabel")}
          </h2>
          {CHAT_CHANNELS.map((key) => {
            const active = key === channel;
            // As on mIRC, a room with new messages turns red.
            const unread = SAMPLE_CHAT[key].unread && !read.includes(key);
            return (
              <button
                key={key}
                type="button"
                aria-pressed={active}
                onClick={() => openChannel(key)}
                className={`flex min-h-11 shrink-0 items-center justify-between gap-2 rounded-xl px-3 font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? "bg-cyan-700 text-white"
                    : `hover:bg-white ${unread ? "text-red-700" : "text-ink"}`
                }`}
              >
                {t(`channels.${key}.name`)}
                {unread && <span className="sr-only">{t("unread")}</span>}
                <span className="text-sm font-normal">
                  {onlineCount(key)}
                  <span className="sr-only"> {t("onlineLabel")}</span>
                </span>
              </button>
            );
          })}
        </nav>

        <div className="relative flex min-h-0 min-w-0 flex-1 flex-col lg:order-2">
          <div className="flex items-center justify-between gap-3 border-b border-border-soft px-4 py-2 lg:min-h-12">
            <div className="min-w-0 items-baseline gap-3 lg:flex">
              <h2 className="font-semibold text-ink">
                {t(`channels.${channel}.name`)}
              </h2>
              <p className="text-sm text-ink-soft">
                {t(`channels.${channel}.topic`)}
              </p>
            </div>
            <button
              type="button"
              aria-expanded={showOnline}
              onClick={() => setShowOnline((shown) => !shown)}
              className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-border-soft px-3.5 text-sm font-semibold text-ink lg:hidden"
            >
              {t("online", { count: onlineCount(channel) })}
              <ChevronDownIcon
                className={`h-3.5 w-3.5 transition-transform ${showOnline ? "rotate-180" : ""}`}
              />
            </button>
          </div>
          {showOnline && (
            <div className="absolute top-20 right-3 z-10 max-h-80 w-56 overflow-y-auto rounded-2xl border border-border-soft bg-white p-2 shadow-xl shadow-navy-900/10 lg:hidden">
              {onlineList}
            </div>
          )}

          <div
            ref={logRef}
            role="log"
            tabIndex={0}
            aria-label={t(`channels.${channel}.name`)}
            className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-4 py-4 focus-visible:ring-2 focus-visible:ring-cyan-500/40 focus-visible:outline-none focus-visible:ring-inset"
          >
            <ul className="mt-auto space-y-2.5">
              {lines.map((line, index) =>
                "day" in line ? (
                  <li
                    key={index}
                    className="pt-2 text-sm font-semibold text-ink-soft"
                  >
                    {t(line.day)}
                  </li>
                ) : "joined" in line ? (
                  <Line key={index} time={line.time}>
                    <span className="text-sm text-ink-soft">
                      {t("joined", {
                        name: line.joined,
                        channel: t(`channels.${channel}.name`),
                      })}
                    </span>
                  </Line>
                ) : (
                  <Line key={index} time={line.time}>
                    <button
                      type="button"
                      onClick={() => openCaptain(line.from)}
                      className={`mr-2 font-semibold hover:underline ${SAMPLE_CAPTAINS[line.from].color}`}
                    >
                      {line.from}
                    </button>
                    {line.text}
                  </Line>
                ),
              )}
              {own.map((message) => (
                <Line key={`own-${message.id}`} time={message.time}>
                  <span className="mr-2 font-semibold text-cyan-800">
                    {myName}
                  </span>
                  {message.text}
                </Line>
              ))}
            </ul>
          </div>

          {captain && (
            <div className="mx-3 mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-border-soft bg-surface-alt px-4 py-2">
              <div className="min-w-0 flex-1 basis-40">
                <p className="font-semibold text-ink">{captain}</p>
                <p className="text-sm text-ink-soft">
                  {t("captainOf", { yacht: SAMPLE_CAPTAINS[captain].yacht })}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReported(true)}
                className="min-h-11 px-2 text-sm font-semibold text-red-700 hover:text-red-800"
              >
                {t("report")}
              </button>
              <button
                type="button"
                onClick={() => setCaptain(null)}
                className="min-h-11 rounded-full border border-cyan-700 bg-white px-4 text-sm font-semibold text-cyan-700 hover:bg-cyan-50"
              >
                {t("close")}
              </button>
              {reported && (
                <p role="status" className="w-full text-sm text-ink-soft">
                  {t("reportTrial")}
                </p>
              )}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="flex gap-2 border-t border-border-soft p-2 sm:p-3"
          >
            <input
              type="text"
              aria-label={t("messageLabel")}
              placeholder={t("messagePlaceholder")}
              autoComplete="off"
              maxLength={500}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              className="min-h-12 min-w-0 flex-1 rounded-full border border-border-soft bg-white px-5 text-base text-ink placeholder:text-ink-soft focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10 focus:outline-none"
            />
            <button
              type="submit"
              className="min-h-12 shrink-0 rounded-full bg-cyan-700 px-6 font-semibold text-white transition-colors hover:bg-cyan-800"
            >
              {t("send")}
            </button>
          </form>
        </div>

        <aside className="hidden w-48 shrink-0 overflow-y-auto border-r border-border-soft bg-surface-alt p-2 lg:order-1 lg:block">
          <h2 className="px-2 pt-1 pb-1.5 text-sm font-semibold text-ink-soft">
            {t("online", { count: onlineCount(channel) })}
          </h2>
          {onlineList}
        </aside>
      </div>
    </div>
  );
}

function Line({ time, children }: { time: string; children: React.ReactNode }) {
  return (
    <li className="flex items-baseline gap-3">
      <span className="w-10 shrink-0 text-xs text-ink-soft tabular-nums">
        {time}
      </span>
      <div className="min-w-0 leading-relaxed wrap-anywhere text-ink">
        {children}
      </div>
    </li>
  );
}

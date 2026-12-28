"use client";

import { useId, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { control, fieldLabel, SelectField } from "@/components/CalculatorParts";
import { CommunityGuest } from "@/components/CommunityGuest";
import { InfoIcon } from "@/components/icons";
import { TextField } from "@/components/TextField";
import { SAMPLE_CAPTAINS, type SampleCaptain } from "@/content/sampleChat";
import {
  FORUM_SECTIONS,
  SAMPLE_TOPICS,
  type ForumSection,
} from "@/content/sampleForum";
import { useProfilePreview, type Profile } from "@/lib/profilePreview";

const primary =
  "min-h-12 rounded-full bg-cyan-700 px-7 font-semibold text-white transition-colors hover:bg-cyan-800";
const outline =
  "min-h-11 rounded-full border border-cyan-700 bg-white px-5 text-sm font-semibold text-cyan-700 transition-colors hover:bg-cyan-50";

// `from` is a made-up captain, or null for the visitor.
type Post = { from: SampleCaptain | null; daysAgo: number; text: string };
type Topic = {
  id: string;
  section: ForumSection;
  title: string;
  posts: Post[];
};

// The Community forum: topics by section, each with its replies. TRIAL VERSION:
// the posts are invented (src/content/sampleForum.ts), and what you write stays
// on the page until you leave it. Only for captains with a (trial) profile.
export function CommunityForum() {
  const t = useTranslations("Community.forum");
  const preview = useProfilePreview();
  if (!preview) return <div className="min-h-[34rem]" />;
  return preview.profile ? (
    <Forum profile={preview.profile} />
  ) : (
    <CommunityGuest
      title={t("guestTitle")}
      text={t("guestText")}
      canSignUp={!preview.business}
      topics={FORUM_SECTIONS.map((key) => ({
        name: t(`sections.${key}.name`),
        text: t(`sections.${key}.text`),
      }))}
    />
  );
}

function Forum({ profile }: { profile: Profile }) {
  const t = useTranslations("Community.forum");
  const [topics, setTopics] = useState<Topic[]>(SAMPLE_TOPICS);
  const [section, setSection] = useState<ForumSection | "all">("all");
  const [view, setView] = useState<"list" | "new" | { topic: string }>("list");
  const myName = profile.name.trim().split(/\s+/)[0] || t("you");

  const open =
    typeof view === "object" && topics.find(({ id }) => id === view.topic);

  function show(next: typeof view) {
    setView(next);
    window.scrollTo(0, 0);
  }

  if (view === "new") {
    return (
      <NewTopic
        section={section === "all" ? "" : section}
        onCancel={() => show("list")}
        onPost={(topic) => {
          const id = crypto.randomUUID();
          setTopics((current) => [
            {
              id,
              section: topic.section,
              title: topic.title,
              posts: [{ from: null, daysAgo: 0, text: topic.text }],
            },
            ...current,
          ]);
          show({ topic: id });
        }}
      />
    );
  }

  if (open) {
    return (
      <TopicView
        key={open.id}
        topic={open}
        myName={myName}
        myYacht={profile.yachts[0]?.name}
        onBack={() => show("list")}
        onReply={(text) =>
          setTopics((current) =>
            current.map((topic) =>
              topic.id === open.id
                ? {
                    ...topic,
                    posts: [...topic.posts, { from: null, daysAgo: 0, text }],
                  }
                : topic,
            ),
          )
        }
      />
    );
  }

  const shown = topics
    .filter((topic) => section === "all" || topic.section === section)
    .sort((a, b) => lastPost(a).daysAgo - lastPost(b).daysAgo);

  return (
    <div>
      <p className="mb-5 flex gap-3 rounded-2xl bg-cyan-50 px-5 py-4 text-sm leading-relaxed text-ink-soft">
        <InfoIcon className="mt-0.5 h-5 w-5 shrink-0 text-cyan-700" />
        <span>{t("trialNote")}</span>
      </p>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {(["all", ...FORUM_SECTIONS] as const).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={section === key}
              onClick={() => setSection(key)}
              className={
                section === key
                  ? "min-h-11 rounded-full border border-navy-900 bg-navy-900 px-5 text-sm font-semibold text-white"
                  : outline
              }
            >
              {key === "all" ? t("all") : t(`sections.${key}.name`)}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => show("new")} className={primary}>
          {t("newTopic")}
        </button>
      </div>

      {shown.length === 0 && <p className="mt-6 text-ink-soft">{t("empty")}</p>}
      <ul className="mt-6 divide-y divide-border-soft rounded-2xl border border-border-soft bg-white empty:hidden">
        {shown.map((topic) => {
          const last = lastPost(topic);
          return (
            <li key={topic.id}>
              <button
                type="button"
                onClick={() => show({ topic: topic.id })}
                className="w-full px-5 py-4 text-left transition-colors hover:bg-surface-alt sm:px-6"
              >
                <span className="block text-lg font-semibold wrap-anywhere text-ink">
                  {topic.title}
                </span>
                <span className="mt-1 block text-sm text-ink-soft">
                  {[
                    t(`sections.${topic.section}.name`),
                    t("replies", { count: topic.posts.length - 1 }),
                    t("lastPost", {
                      name: last.from ?? myName,
                      days: last.daysAgo,
                    }),
                  ].join(" · ")}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const lastPost = (topic: Topic) => topic.posts[topic.posts.length - 1];

function TopicView({
  topic,
  myName,
  myYacht,
  onBack,
  onReply,
}: {
  topic: Topic;
  myName: string;
  myYacht?: string;
  onBack: () => void;
  onReply: (text: string) => void;
}) {
  const t = useTranslations("Community.forum");
  const community = useTranslations("Community");
  const replyId = useId();
  const [reply, setReply] = useState("");
  const [reported, setReported] = useState<number[]>([]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!reply.trim()) return;
    onReply(reply.trim());
    setReply("");
  }

  return (
    <div className="mx-auto max-w-3xl">
      <button
        type="button"
        onClick={onBack}
        className="min-h-11 font-semibold text-cyan-700 hover:text-cyan-600"
      >
        <span aria-hidden>&larr; </span>
        {t("back")}
      </button>
      <h2 className="mt-2 text-2xl font-medium tracking-tight wrap-anywhere text-ink sm:text-3xl">
        {topic.title}
      </h2>
      <p className="mt-1 text-sm text-ink-soft">
        {t(`sections.${topic.section}.name`)}
      </p>
      <ul className="mt-6 space-y-3">
        {topic.posts.map((post, index) => {
          const captain = post.from && SAMPLE_CAPTAINS[post.from];
          const yacht = captain ? captain.yacht : myYacht;
          return (
            <li
              key={index}
              className="rounded-2xl border border-border-soft bg-white p-5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <p className="text-sm text-ink-soft">
                  <span
                    className={`text-base font-semibold ${captain ? captain.color : "text-cyan-800"}`}
                  >
                    {post.from ?? myName}
                  </span>
                  {yacht && ` · ${yacht}`}
                </p>
                <p className="text-sm text-ink-soft">
                  {t("ago", { days: post.daysAgo })}
                </p>
              </div>
              <p className="mt-2 leading-relaxed whitespace-pre-line wrap-anywhere text-ink">
                {post.text}
              </p>
              {post.from &&
                (reported.includes(index) ? (
                  <p role="status" className="mt-3 text-sm text-ink-soft">
                    {community("reportTrial")}
                  </p>
                ) : (
                  <button
                    type="button"
                    aria-label={t("reportName", { name: post.from })}
                    onClick={() => setReported([...reported, index])}
                    className="mt-1 min-h-11 text-sm font-semibold text-ink-soft hover:text-red-700"
                  >
                    {community("report")}
                  </button>
                ))}
            </li>
          );
        })}
      </ul>
      <form onSubmit={handleSubmit} className="mt-8">
        <label htmlFor={replyId} className={fieldLabel}>
          {t("reply")}
        </label>
        <textarea
          id={replyId}
          rows={4}
          required
          maxLength={4000}
          value={reply}
          onChange={(event) => setReply(event.target.value)}
          className={`${control} mt-2.5`}
        />
        <button type="submit" className={`${primary} mt-4`}>
          {t("postReply")}
        </button>
      </form>
    </div>
  );
}

function NewTopic({
  section: initial,
  onCancel,
  onPost,
}: {
  section: ForumSection | "";
  onCancel: () => void;
  onPost: (topic: {
    section: ForumSection;
    title: string;
    text: string;
  }) => void;
}) {
  const t = useTranslations("Community.forum");
  const textId = useId();
  const [section, setSection] = useState<ForumSection>(initial || "sailing");
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim() || !text.trim()) return;
    onPost({ section, title: title.trim(), text: text.trim() });
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-3xl space-y-5">
      <h2 className="text-2xl font-medium tracking-tight text-ink sm:text-3xl">
        {t("newTopic")}
      </h2>
      <TextField
        label={t("topicTitle")}
        required
        maxLength={120}
        placeholder={t("topicTitlePlaceholder")}
        value={title}
        onChange={(event) => setTitle(event.target.value)}
      />
      <SelectField
        id="forum-section"
        label={t("section")}
        placeholder=""
        value={section}
        onChange={setSection}
        options={FORUM_SECTIONS.map((value) => ({
          value,
          label: t(`sections.${value}.name`),
        }))}
      />
      <div>
        <label htmlFor={textId} className={fieldLabel}>
          {t("topicText")}
        </label>
        <textarea
          id={textId}
          rows={6}
          required
          maxLength={4000}
          value={text}
          onChange={(event) => setText(event.target.value)}
          className={`${control} mt-2.5`}
        />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className={primary}>
          {t("postTopic")}
        </button>
        <button type="button" onClick={onCancel} className={outline}>
          {t("cancel")}
        </button>
      </div>
    </form>
  );
}

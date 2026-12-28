import type { SampleCaptain } from "@/content/sampleChat";

// TRIAL VERSION of the Community forum: invented captains and posts, so the page
// shows how it will work. Replace with real posts (accounts + a database) before
// this goes to the live site. Section names are under
// Community.forum.sections.<key> in the messages.

export const FORUM_SECTIONS = ["sailing", "boat", "paperwork", "crew"] as const;
export type ForumSection = (typeof FORUM_SECTIONS)[number];

export type SamplePost = {
  from: SampleCaptain;
  daysAgo: number;
  text: string;
};
export type SampleTopic = {
  id: string;
  section: ForumSection;
  title: string;
  // The first post opens the topic; the rest are replies.
  posts: SamplePost[];
};

export const SAMPLE_TOPICS: SampleTopic[] = [
  {
    id: "quiet-anchorage",
    section: "sailing",
    title: "Quiet anchorage in the bay for two nights?",
    posts: [
      {
        from: "Tom",
        daysAgo: 1,
        text: "We're arriving with kids on board and would like somewhere calm, away from the ferries. Where do you usually stop?",
      },
      {
        from: "Goran",
        daysAgo: 1,
        text: "We like the inner part of the bay. It gets very quiet there once the day boats leave.",
      },
      {
        from: "Lena",
        daysAgo: 0,
        text: "Same for us. Arrive before the afternoon and you can pick your spot.",
      },
    ],
  },
  {
    id: "winter-storage",
    section: "boat",
    title: "Leaving the boat here over the winter",
    posts: [
      {
        from: "Ines",
        daysAgo: 3,
        text: "First winter in Montenegro. What do you ask for when someone looks after your boat?",
      },
      {
        from: "Marco",
        daysAgo: 3,
        text: "Photos every week, a bilge and battery check, and a call after every strong wind. Put it all in writing.",
      },
      {
        from: "Goran",
        daysAgo: 2,
        text: "And leave a spare key and a list of what's switched on.",
      },
      {
        from: "Ines",
        daysAgo: 2,
        text: "Very useful, thank you both.",
      },
    ],
  },
  {
    id: "clearance-papers",
    section: "paperwork",
    title: "How early do you prepare your papers for clearing in?",
    posts: [
      {
        from: "Lena",
        daysAgo: 5,
        text: "I'd like to have everything ready before we leave Italy. Do you do it yourselves or through an agent?",
      },
      {
        from: "Marco",
        daysAgo: 4,
        text: "We used an agent the first time and did it ourselves after that. The Clearance IN page here has the list.",
      },
    ],
  },
  {
    id: "deckhand",
    section: "crew",
    title: "Looking for a deckhand for one week",
    posts: [
      {
        from: "Marco",
        daysAgo: 8,
        text: "Our deckhand is going home for a week. Does anyone know someone reliable who could step in?",
      },
    ],
  },
];

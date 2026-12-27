// TRIAL VERSION of the Community chat: invented captains and messages, so the
// page shows how it will work. Nothing here is real or live. Replace with real
// messages (accounts + a realtime service) before this goes to the live site.
// Channel names and topics are under Community.channels.<key> in the messages.

export const CHAT_CHANNELS = ["general", "bokaBay", "help"] as const;
export type ChatChannel = (typeof CHAT_CHANNELS)[number];

export const SAMPLE_CAPTAINS = {
  Marco: { yacht: "Stella Blu", color: "text-amber-800" },
  Goran: { yacht: "Galeb", color: "text-violet-800" },
  Ines: { yacht: "Aurora", color: "text-emerald-800" },
  Tom: { yacht: "Second Wind", color: "text-rose-800" },
  Lena: { yacht: "Nordlys", color: "text-blue-800" },
} as const;
export type SampleCaptain = keyof typeof SAMPLE_CAPTAINS;

export type SampleLine =
  | { day: "yesterday" | "today" }
  | { time: string; joined: SampleCaptain }
  | { time: string; from: SampleCaptain; text: string };

export const SAMPLE_CHAT: Record<
  ChatChannel,
  // `unread`: new messages wait there until the room is opened.
  { online: SampleCaptain[]; unread?: boolean; lines: SampleLine[] }
> = {
  general: {
    online: ["Goran", "Ines", "Lena", "Marco", "Tom"],
    lines: [
      { day: "today" },
      {
        time: "18:02",
        from: "Tom",
        text: "Hello all, first time in Montenegro next week. Anyone else coming from Italy?",
      },
      {
        time: "18:05",
        from: "Marco",
        text: "Yes, from Bari. We'll be in on Tuesday if the wind allows.",
      },
      {
        time: "18:06",
        from: "Lena",
        text: "We crossed on Sunday. Calm all the way.",
      },
      {
        time: "18:11",
        from: "Tom",
        text: "Good to hear. See you in the bay then!",
      },
    ],
  },
  bokaBay: {
    online: ["Goran", "Ines", "Lena", "Marco"],
    unread: true,
    lines: [
      { day: "yesterday" },
      {
        time: "21:14",
        from: "Goran",
        text: "Wind is dropping near Perast, quiet night ahead.",
      },
      { time: "21:20", from: "Ines", text: "Same here. Thanks Goran." },
      { day: "today" },
      {
        time: "17:41",
        from: "Lena",
        text: "Coming in tomorrow morning. Is it still 6 knots in the Verige strait?",
      },
      {
        time: "17:43",
        from: "Goran",
        text: "Yes, 6 in Verige and Kumbor, 10 in the rest of the bay.",
      },
      { time: "17:44", from: "Lena", text: "Perfect, thank you." },
      { time: "18:02", joined: "Marco" },
      {
        time: "18:03",
        from: "Marco",
        text: "Good evening everyone. Anyone near Kotor tonight?",
      },
      {
        time: "18:05",
        from: "Ines",
        text: "We are. Come and say hello, blue multihull.",
      },
      {
        time: "18:06",
        from: "Marco",
        text: "On our way in, about an hour.",
      },
    ],
  },
  help: {
    online: ["Goran", "Ines", "Tom"],
    unread: true,
    lines: [
      { day: "today" },
      {
        time: "16:20",
        from: "Ines",
        text: "Torn genoa. Who repairs sails around Tivat?",
      },
      {
        time: "16:26",
        from: "Goran",
        text: "Look under Sails & Rigging in Contractors, there are a few listed.",
      },
      {
        time: "16:31",
        from: "Ines",
        text: "Found one, he picks it up tomorrow. Thank you!",
      },
      {
        time: "17:58",
        from: "Tom",
        text: "Do I need a port agent for duty-free diesel?",
      },
    ],
  },
};

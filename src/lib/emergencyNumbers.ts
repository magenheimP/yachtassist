// The Emergency Numbers page. Lives may depend on these: change a number only
// with an official source, and update EMERGENCY_CHECKED when you check them all.
// Labels are under Emergency.numbers.<key> in the messages.
//
// Sources (checked 28 December 2026):
// - 129, VHF 16 and the centre's direct line: Maritime Operations Centre,
//   https://www.gov.me/en/article/maritime-operations-operational-center-moc
// - 112, 122, 123, 124: OSCE Mission to Montenegro and the ITF's list of
//   Montenegrin authorities (2022), which also has 19807.
//   https://www.osce.org/files/f/documents/1/c/282426.pdf
//   https://www.itf-oecd.org/sites/default/files/mne_control_bodies_2022_fin.pdf
export const EMERGENCY_CHECKED = "2026-12-28";

export const MAIN_NUMBERS = [
  { key: "sea", number: "129" },
  { key: "general", number: "112" },
] as const;

export const SERVICE_NUMBERS = [
  { key: "police", number: "122" },
  { key: "fire", number: "123" },
  { key: "ambulance", number: "124" },
  { key: "seaDirect", number: "+382 30 313 088" },
  { key: "road", number: "19807" },
] as const;

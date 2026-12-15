/** German-slug landing pages for adult amateur footballers; copy lives under `footballPages.pages.<key>`. */
export const FOOTBALL_PAGES = [
  { slug: "athletiktraining-fussball", key: "athletik" },
  { slug: "schnelligkeitstraining-fussball", key: "speed" },
  { slug: "personal-trainer-fussball-muenchen", key: "trainer" },
] as const;

export type FootballPageKey = (typeof FOOTBALL_PAGES)[number]["key"];

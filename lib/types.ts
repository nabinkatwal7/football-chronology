export type Category =
  | "founded" | "trophy" | "stadium" | "manager" | "player"
  | "record" | "rebrand" | "financial" | "historic";

export interface TimelineEvent {
  id: string;
  year: number;
  date?: string; // ISO date, optional
  title: string;
  description: string;
  category: Category;
  icon: string;
  image?: string;
  link?: string;
}

export interface CategoryMeta {
  label: string;
  icon: string;
  color: string; // hex, used for badges and glow
}

/** Everything the UI and the 3D scenes need to re-skin themselves for a club. */
export interface ClubTheme {
  primary: string;      // main accent (buttons, progress, glow)
  primaryLight: string; // lighter variant for text on dark backgrounds
  secondary: string;
  accent: string;       // gold/trim colour
  seatColors: string[]; // palette for the procedural stadium seats
  hdri: string;         // real stadium HDRI (public/hdri) used for background + reflections
  crest: { style: "stripes" | "band"; initials: string };
}

/** Live data from TheSportsDB (free API). Every field is optional; the UI falls back to local data. */
export interface RemoteTeam {
  badge?: string;
  logo?: string;
  banner?: string;
  fanart: string[];
  equipment?: string; // kit image
  description?: string;
  website?: string;
  formedYear?: number;
  stadium?: string;
  stadiumCapacity?: number;
}

export interface Honour { label: string; value: number }

export interface Club {
  slug: string;
  /** TheSportsDB team id, used to pull badge, fanart, kit and bio. */
  sportsDbId: string;
  name: string;
  shortName: string;
  founded: number;
  tagline: string;
  nickname: string;
  city: string;
  country: string;
  stadium: { name: string; capacity: number; note?: string };
  colorsLabel: string;
  about: string;
  /** Headline honours, counted at the end of the 2024–25 season. Update when the data refreshes. */
  honours: Honour[];
  theme: ClubTheme;
  events: TimelineEvent[];
  /** Filled at request time by lib/remote.ts; absent if the API is unreachable. */
  remote?: RemoteTeam;
}

import type { Club, TimelineEvent } from "@/lib/types";
import { realMadrid } from "./real-madrid";
import { barcelona } from "./barcelona";

// Club registry. To add a club: create data/clubs/<slug>.ts and add it to this array.
// Routes, theming, 3D scenes and static params all derive from this list.
const sort = (c: Club): Club => ({
  ...c,
  events: [...c.events].sort((a, b) => a.year - b.year || (a.date ?? "").localeCompare(b.date ?? "")),
});

export const clubs: Club[] = [realMadrid, barcelona].map(sort);

export const getClub = (slug: string): Club | undefined => clubs.find((c) => c.slug === slug);

export type { Club, TimelineEvent };

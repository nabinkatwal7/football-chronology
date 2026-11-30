import type { Category, CategoryMeta, TimelineEvent } from "./types";

export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export const CATEGORIES: Record<Category, CategoryMeta> = {
  founded:   { label: "Founded",   icon: "🏛️", color: "#f5c451" },
  trophy:    { label: "Trophy",    icon: "🏆", color: "#ffd43b" },
  stadium:   { label: "Stadium",   icon: "🏟️", color: "#38bdf8" },
  manager:   { label: "Manager",   icon: "🧠", color: "#a78bfa" },
  player:    { label: "Player",    icon: "⚽", color: "#34d399" },
  record:    { label: "Record",    icon: "📈", color: "#fb923c" },
  rebrand:   { label: "Rebrand",   icon: "🎨", color: "#f472b6" },
  financial: { label: "Financial", icon: "💷", color: "#94a3b8" },
  historic:  { label: "Historic",  icon: "📜", color: "#ef4444" },
};

export const decadeOf = (year: number) => Math.floor(year / 10) * 10;
export const decadeLabel = (d: number) => `${d}s`;

export function getDecades(events: TimelineEvent[]): number[] {
  return Array.from(new Set(events.map((e) => decadeOf(e.year)))).sort((a, b) => a - b);
}

export function matchesQuery(e: TimelineEvent, q: string): boolean {
  const s = q.trim().toLowerCase();
  if (!s) return true;
  return [String(e.year), e.title, e.description, e.category].some((f) => f.toLowerCase().includes(s));
}
